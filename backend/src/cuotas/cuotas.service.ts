import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Alumno } from '../alumnos/entities/alumno.entity';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { EstadoCuota, MedioPago } from '../common/enums';
import { ConfiguracionService } from '../configuracion/configuracion.service';
import { MovimientosService } from '../movimientos/movimientos.service';
import { Cuota } from './entities/cuota.entity';

@Injectable()
export class CuotasService {
  constructor(
    @InjectRepository(Cuota) private readonly cuotas: Repository<Cuota>,
    @InjectRepository(Alumno) private readonly alumnos: Repository<Alumno>,
    private readonly dataSource: DataSource,
    private readonly config: ConfiguracionService,
    private readonly movimientos: MovimientosService,
    private readonly auditoria: AuditoriaService,
  ) {}

  /** Alumnos activos con el estado de su cuota del período (o sin cuota generada). */
  async listarPorPeriodo(periodo: string) {
    const [alumnos, cuotas] = await Promise.all([
      this.alumnos.find({ where: { activo: true }, order: { apellido: 'ASC', nombre: 'ASC' } }),
      this.cuotas.find({ where: { periodo } }),
    ]);
    const porAlumno = new Map(cuotas.map((c) => [c.alumnoId, c]));
    return alumnos.map((a) => {
      const c = porAlumno.get(a.id);
      return { alumnoId: a.id, dni: a.dni, nombre: a.nombre, apellido: a.apellido, cuotaId: c?.id ?? null, monto: c?.monto ?? null, estado: c?.estado ?? null, fechaPago: c?.fechaPago ?? null };
    });
  }

  async generar(periodo: string, actorId: number) {
    const monto = await this.config.cuotaMonto();
    if (!(monto > 0)) throw new BadRequestException('Primero definí el monto de la cuota en Administración');
    const [alumnos, existentes] = await Promise.all([this.alumnos.find({ where: { activo: true } }), this.cuotas.find({ where: { periodo } })]);
    const conCuota = new Set(existentes.map((c) => c.alumnoId));
    const nuevas = alumnos.filter((a) => !conCuota.has(a.id)).map((a) => this.cuotas.create({ alumnoId: a.id, periodo, monto }));
    await this.cuotas.save(nuevas);
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'generar_cuotas', entidad: 'cuota', detalle: { periodo, creadas: nuevas.length } });
    return { creadas: nuevas.length };
  }

  /** Cobra la cuota y registra el ingreso en caja en una sola transacción. */
  async pagar(id: number, medioPago: MedioPago, actorId: number) {
    await this.dataSource.transaction(async (m) => {
      const cuota = await m.findOne(Cuota, { where: { id }, lock: { mode: 'pessimistic_write' } });
      if (!cuota) throw new NotFoundException('Cuota no encontrada');
      if (cuota.estado === EstadoCuota.PAGADA) throw new ConflictException('La cuota ya está pagada');
      const alumno = await m.findOne(Alumno, { where: { id: cuota.alumnoId }, withDeleted: true });
      cuota.estado = EstadoCuota.PAGADA;
      cuota.fechaPago = new Date();
      await m.save(cuota);
      await this.movimientos.registrarCobro(m, { monto: cuota.monto, medioPago, descripcion: `Cuota ${cuota.periodo} - ${alumno?.apellido} ${alumno?.nombre}`, cuotaId: cuota.id, usuarioId: actorId });
    });
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'cobrar_cuota', entidad: 'cuota', entidadId: id, detalle: { medioPago } });
    return { ok: true };
  }

  /** Vuelve la cuota a pendiente y elimina el ingreso asociado. */
  async anularPago(id: number, actorId: number) {
    await this.dataSource.transaction(async (m) => {
      await this.obtener(id);
      await m.update(Cuota, id, { estado: EstadoCuota.PENDIENTE, fechaPago: null });
      await this.movimientos.eliminarPorCuota(m, id);
    });
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'anular_pago', entidad: 'cuota', entidadId: id });
    return { ok: true };
  }

  async eliminar(id: number, actorId: number) {
    const antes = await this.obtener(id);
    await this.dataSource.transaction(async (m) => {
      await m.softDelete(Cuota, id);
      await this.movimientos.eliminarPorCuota(m, id);
    });
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'eliminar', entidad: 'cuota', entidadId: id, detalle: antes });
    return { ok: true };
  }

  private async obtener(id: number) {
    const c = await this.cuotas.findOneBy({ id });
    if (!c) throw new NotFoundException('Cuota no encontrada');
    return c;
  }
}
