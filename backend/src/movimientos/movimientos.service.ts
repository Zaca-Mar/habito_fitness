import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, EntityManager, Repository } from 'typeorm';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { EstadoCuota, MedioPago, TipoMovimiento } from '../common/enums';
import { rangoDelDia, rangoDelMes } from '../common/utils/fechas';
import { Cuota } from '../cuotas/entities/cuota.entity';
import { GuardarMovimientoDto } from './dto/movimiento.dto';
import { Movimiento } from './entities/movimiento.entity';

const mediodia = (f: string) => new Date(`${f}T12:00:00`);
type CambioSaldo = Map<MedioPago, number>;

const impacto = (movimiento: Pick<Movimiento, 'tipo' | 'monto'>) =>
  movimiento.tipo === TipoMovimiento.INGRESO ? Number(movimiento.monto) : -Number(movimiento.monto);

const sumarCambio = (cambios: CambioSaldo, medio: MedioPago, cambio: number) => {
  cambios.set(medio, (cambios.get(medio) ?? 0) + cambio);
};

@Injectable()
export class MovimientosService {
  constructor(
    @InjectRepository(Movimiento) private readonly repo: Repository<Movimiento>,
    private readonly dataSource: DataSource,
    private readonly auditoria: AuditoriaService,
  ) {}

  listarPorMes(mes: string) {
    const { desde, hasta } = rangoDelMes(mes);
    return this.repo.find({ where: { fecha: Between(desde, hasta) }, relations: { usuario: true }, order: { fecha: 'DESC', id: 'DESC' } });
  }

  listarPorFecha(fecha: string) {
    const { desde, hasta } = rangoDelDia(fecha);
    return this.repo.find({ where: { fecha: Between(desde, hasta) }, relations: { usuario: true }, order: { fecha: 'DESC', id: 'DESC' } });
  }

  /** Saldo en caja: total y por medio de pago. */
  async caja() {
    const filas = await this.repo.createQueryBuilder('m')
      .select('m.medioPago', 'medioPago')
      .addSelect("SUM(CASE WHEN m.tipo = 'ingreso' THEN m.monto ELSE -m.monto END)", 'saldo')
      .groupBy('m.medioPago').getRawMany<{ medioPago: MedioPago; saldo: string }>();
    const porMedio = filas.map((f) => ({ medioPago: f.medioPago, saldo: Number(f.saldo) }));
    return { total: porMedio.reduce((s, f) => s + f.saldo, 0), porMedio };
  }

  async crear(dto: GuardarMovimientoDto, actorId: number) {
    const m = await this.dataSource.transaction(async (manager) => {
      const cambios: CambioSaldo = new Map();
      sumarCambio(cambios, dto.medioPago, impacto(dto));
      await this.validarSaldoFinal(cambios, manager);
      const repo = manager.getRepository(Movimiento);
      return repo.save(repo.create({ ...dto, descripcion: dto.descripcion ?? null, fecha: dto.fecha ? mediodia(dto.fecha) : new Date(), usuarioId: actorId }));
    });
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'crear', entidad: 'movimiento', entidadId: m.id, detalle: dto });
    return { id: m.id };
  }

  async actualizar(id: number, dto: GuardarMovimientoDto, actorId: number) {
    const antes = await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(Movimiento);
      const movimiento = await repo.findOneBy({ id });
      if (!movimiento) throw new NotFoundException('Movimiento no encontrado');

      const cambios: CambioSaldo = new Map();
      sumarCambio(cambios, movimiento.medioPago, -impacto(movimiento));
      sumarCambio(cambios, dto.medioPago, impacto(dto));
      await this.validarSaldoFinal(cambios, manager);
      await repo.update(id, { tipo: dto.tipo, monto: dto.monto, medioPago: dto.medioPago, categoria: dto.categoria, descripcion: dto.descripcion ?? null, ...(dto.fecha ? { fecha: mediodia(dto.fecha) } : {}) });
      return movimiento;
    });
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'editar', entidad: 'movimiento', entidadId: id, detalle: { antes, despues: dto } });
    return { ok: true };
  }

  /** Si el movimiento era el cobro de una cuota, la cuota vuelve a quedar pendiente. */
  async eliminar(id: number, actorId: number) {
    const antes = await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(Movimiento);
      const movimiento = await repo.findOneBy({ id });
      if (!movimiento) throw new NotFoundException('Movimiento no encontrado');

      const cambios: CambioSaldo = new Map();
      sumarCambio(cambios, movimiento.medioPago, -impacto(movimiento));
      await this.validarSaldoFinal(cambios, manager);
      await manager.softDelete(Movimiento, id);
      if (movimiento.cuotaId) await manager.update(Cuota, movimiento.cuotaId, { estado: EstadoCuota.PENDIENTE, fechaPago: null });
      return movimiento;
    });
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'eliminar', entidad: 'movimiento', entidadId: id, detalle: antes });
    return { ok: true };
  }

  // --- Operaciones que usa el módulo de cuotas dentro de su transacción ---

  registrarCobro(m: EntityManager, d: { monto: number; medioPago: MedioPago; descripcion: string; cuotaId: number; usuarioId: number }) {
    return m.save(m.create(Movimiento, { ...d, tipo: TipoMovimiento.INGRESO, categoria: 'cuota', fecha: new Date() }));
  }

  async eliminarPorCuota(m: EntityManager, cuotaId: number) {
    const movimientos = await m.getRepository(Movimiento).find({ where: { cuotaId } });
    const cambios: CambioSaldo = new Map();
    movimientos.forEach((movimiento) => sumarCambio(cambios, movimiento.medioPago, -impacto(movimiento)));
    await this.validarSaldoFinal(cambios, m);
    return m.softDelete(Movimiento, { cuotaId });
  }

  private async validarSaldoFinal(cambios: CambioSaldo, manager: EntityManager) {
    if (!cambios.size) return;
    const repo = manager.getRepository(Movimiento);
    for (const medio of [...cambios.keys()].sort()) {
      await repo.findOne({ where: { medioPago: medio }, order: { id: 'DESC' }, lock: { mode: 'pessimistic_write' } });
    }
    const filas = await repo.createQueryBuilder('m')
      .select('m.medioPago', 'medioPago')
      .addSelect("SUM(CASE WHEN m.tipo = 'ingreso' THEN m.monto ELSE -m.monto END)", 'saldo')
      .groupBy('m.medioPago').getRawMany<{ medioPago: MedioPago; saldo: string }>();
    const saldos = new Map(filas.map((f) => [f.medioPago, Number(f.saldo)]));

    for (const [medio, cambio] of cambios) {
      const saldo = saldos.get(medio) ?? 0;
      if (cambio < 0 && Math.round((saldo + cambio) * 100) < 0) {
        if (saldo < 0) {
          throw new BadRequestException(`El saldo de ${medio} ya es negativo (${saldo.toLocaleString('es-AR')}). Regulariza la caja antes de reducirlo más.`);
        }
        const disponible = `$ ${saldo.toLocaleString('es-AR', { maximumFractionDigits: 2 })}`;
        throw new BadRequestException(`Saldo insuficiente en ${medio}. Disponible: ${disponible}`);
      }
    }
  }
}
