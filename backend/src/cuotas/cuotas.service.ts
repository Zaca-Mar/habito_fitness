import { BadRequestException, ConflictException, Injectable, NotFoundException, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Cron } from '@nestjs/schedule';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { Alumno } from '../alumnos/entities/alumno.entity';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { EstadoCuota, MedioPago } from '../common/enums';
import { periodoLimiteMora } from '../common/utils/fechas';
import { ConfiguracionService } from '../configuracion/configuracion.service';
import { MovimientosService } from '../movimientos/movimientos.service';
import { Cuota } from './entities/cuota.entity';

@Injectable()
export class CuotasService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Cuota) private readonly cuotas: Repository<Cuota>,
    @InjectRepository(Alumno) private readonly alumnos: Repository<Alumno>,
    private readonly dataSource: DataSource,
    private readonly config: ConfiguracionService,
    private readonly movimientos: MovimientosService,
    private readonly auditoria: AuditoriaService,
    private readonly cfg: ConfigService,
  ) {}

  private periodoLimite() {
    return periodoLimiteMora(new Date(), Number(this.cfg.get('DIAS_GRACIA_CUOTA', 7)));
  }

  /** Al arrancar el servidor, por si estuvo apagado cuando tocaba el control diario. */
  onApplicationBootstrap() { return this.desactivarMorosos(); }

  /** Cuotas pendientes vencidas que siguen "vivas": no hay una cuota pagada de un período posterior. */
  private morosas(m: EntityManager, alumnoId?: number) {
    const qb = m.createQueryBuilder(Cuota, 'c')
      .where('c.estado = :pend', { pend: EstadoCuota.PENDIENTE })
      .andWhere('c.periodo < :limite', { limite: this.periodoLimite() })
      .andWhere(
        `NOT EXISTS (SELECT 1 FROM cuotas p WHERE p.alumnoId = c.alumnoId AND p.estado = :pag AND p.periodo > c.periodo AND p.eliminadoEn IS NULL)`,
        { pag: EstadoCuota.PAGADA },
      );
    if (alumnoId) qb.andWhere('c.alumnoId = :alumnoId', { alumnoId });
    return qb;
  }

  /** Todos los días a las 3:00: alumnos con una cuota vencida sin regularizar pasan a inactivos. */
  @Cron('0 3 * * *')
  async desactivarMorosos() {
    const filas = await this.morosas(this.dataSource.manager).select('DISTINCT c.alumnoId', 'alumnoId').getRawMany<{ alumnoId: number }>();
    const ids = filas.map((f) => f.alumnoId);
    if (!ids.length) return { desactivados: 0 };
    const activos = await this.alumnos.find({ where: { id: In(ids), activo: true }, select: { id: true } });
    if (!activos.length) return { desactivados: 0 };
    const idsActivos = activos.map((a) => a.id);
    await this.alumnos.update(idsActivos, { activo: false });
    await this.auditoria.registrar({ accion: 'inactivar_morosos', entidad: 'alumno', detalle: { alumnoIds: idsActivos, limite: this.periodoLimite() } });
    return { desactivados: idsActivos.length };
  }

  /** Todos los alumnos con el estado de su cuota del período (o sin cuota generada). */
  async listarPorPeriodo(periodo: string) {
    const [alumnos, cuotas] = await Promise.all([
      this.alumnos.find({ order: { apellido: 'ASC', nombre: 'ASC' } }),
      this.cuotas.find({ where: { periodo } }),
    ]);
    const porAlumno = new Map(cuotas.map((c) => [c.alumnoId, c]));
    return alumnos.map((a) => {
      const c = porAlumno.get(a.id);
      return { alumnoId: a.id, telefono: a.telefono, nombre: a.nombre, apellido: a.apellido, activo: a.activo, cuotaId: c?.id ?? null, monto: c?.monto ?? null, estado: c?.estado ?? null, fechaPago: c?.fechaPago ?? null };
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

  /** Genera la cuota de un alumno puntual (sirve para inactivos que vuelven a pagar). */
  async generarParaAlumno(alumnoId: number, periodo: string, actorId: number) {
    const monto = await this.config.cuotaMonto();
    if (!(monto > 0)) throw new BadRequestException('Primero definí el monto de la cuota en Administración');
    const alumno = await this.alumnos.findOneBy({ id: alumnoId });
    if (!alumno) throw new NotFoundException('Alumno no encontrado');
    if (await this.cuotas.findOneBy({ alumnoId, periodo })) throw new ConflictException('El alumno ya tiene cuota en ese período');
    await this.cuotas.save(this.cuotas.create({ alumnoId, periodo, monto }));
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'generar_cuota_alumno', entidad: 'cuota', detalle: { alumnoId, periodo } });
    return { creadas: 1 };
  }

  /** Cobra la cuota y registra el ingreso en caja en una sola transacción. Si no le quedan deudas vencidas sin regularizar, reactiva al alumno. */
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
      const deudas = await this.morosas(m, cuota.alumnoId).getCount();
      if (!deudas && alumno && !alumno.activo) await m.update(Alumno, alumno.id, { activo: true });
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