import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Alumno } from '../alumnos/entities/alumno.entity';
import { EstadoCuota } from '../common/enums';
import { mesesAtras, rangoDelMes } from '../common/utils/fechas';
import { Cuota } from '../cuotas/entities/cuota.entity';
import { Movimiento } from '../movimientos/entities/movimiento.entity';

const SUMA_INGRESOS = "COALESCE(SUM(CASE WHEN m.tipo = 'ingreso' THEN m.monto END), 0)";
const SUMA_EGRESOS = "COALESCE(SUM(CASE WHEN m.tipo = 'egreso' THEN m.monto END), 0)";

@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Movimiento) private readonly movimientos: Repository<Movimiento>,
    @InjectRepository(Alumno) private readonly alumnos: Repository<Alumno>,
    @InjectRepository(Cuota) private readonly cuotas: Repository<Cuota>,
  ) {}

  async mensual(mes: string) {
    const { desde, hasta } = rangoDelMes(mes);
    const rango = { desde, hasta };
    const entre = 'm.fecha BETWEEN :desde AND :hasta';

    const totales = await this.movimientos.createQueryBuilder('m').select(SUMA_INGRESOS, 'ingresos').addSelect(SUMA_EGRESOS, 'egresos').where(entre, rango).getRawOne();
    const medios = await this.movimientos.createQueryBuilder('m').select('m.medioPago', 'medioPago').addSelect('SUM(m.monto)', 'total')
      .where(entre, rango).andWhere("m.tipo = 'ingreso'").groupBy('m.medioPago').getRawMany();
    const categorias = await this.movimientos.createQueryBuilder('m').select('m.categoria', 'categoria').addSelect('SUM(m.monto)', 'total')
      .where(entre, rango).andWhere("m.tipo = 'egreso'").groupBy('m.categoria').orderBy('total', 'DESC').getRawMany();
    const serie = await this.movimientos.createQueryBuilder('m').select("DATE_FORMAT(m.fecha, '%Y-%m')", 'mes')
      .addSelect(SUMA_INGRESOS, 'ingresos').addSelect(SUMA_EGRESOS, 'egresos')
      .where(entre, { desde: rangoDelMes(mesesAtras(mes, 5)).desde, hasta }).groupBy('mes').orderBy('mes', 'ASC').getRawMany();

    const ingresos = Number(totales.ingresos);
    const egresos = Number(totales.egresos);
    return {
      mes,
      alumnosActivos: await this.alumnos.count({ where: { activo: true } }),
      cuotasPagadas: await this.cuotas.count({ where: { periodo: mes, estado: EstadoCuota.PAGADA } }),
      cuotasPendientes: await this.cuotas.count({ where: { periodo: mes, estado: EstadoCuota.PENDIENTE } }),
      ingresos, egresos, beneficio: ingresos - egresos,
      ingresosPorMedio: medios.map((x) => ({ medioPago: x.medioPago, total: Number(x.total) })),
      egresosPorCategoria: categorias.map((x) => ({ categoria: x.categoria, total: Number(x.total) })),
      serie: serie.map((x) => ({ mes: x.mes, ingresos: Number(x.ingresos), egresos: Number(x.egresos) })),
    };
  }
}
