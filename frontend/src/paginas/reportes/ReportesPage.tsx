import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAviso } from '../../componentes/Avisos';
import SelectorMes from '../../componentes/SelectorMes';
import { Dato, Encabezado, Vacio } from '../../componentes/ui';
import { dinero, mesActual, nombreMes } from '../../formato';
import { MEDIOS } from '../../tipos';
import type { FilaCuota, Movimiento, Reporte } from '../../tipos';

interface DatosReporte {
  mes: string;
  reporte: Reporte;
  movimientos: Movimiento[];
  cuotas: FilaCuota[];
}

export default function ReportesPage() {
  const avisar = useAviso();
  const [mes, setMes] = useState(mesActual());
  const [datos, setDatos] = useState<DatosReporte | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    Promise.all([
      api.get<Reporte>('/reportes/mensual?mes=' + mes),
      api.get<Movimiento[]>('/movimientos?mes=' + mes),
      api.get<FilaCuota[]>('/cuotas?periodo=' + mes),
    ])
      .then(([reporte, movimientos, cuotas]) => {
        if (vigente) setDatos({ mes, reporte, movimientos, cuotas });
      })
      .catch((e) => { if (vigente) avisar(e.message, 'error'); })
      .finally(() => { if (vigente) setCargando(false); });
    return () => { vigente = false; };
  }, [mes, avisar]);

  const datosActuales = datos?.mes === mes ? datos : null;
  const r = datosActuales?.reporte;
  const max = r ? Math.max(1, ...r.serie.flatMap((s) => [s.ingresos, s.egresos])) : 1;
  const exportarPdf = async () => {
    if (!datosActuales) return;
    try {
      const { generarReportePdf } = await import('./generarReportePdf');
      generarReportePdf(datosActuales);
    } catch (e) {
      avisar(e instanceof Error ? e.message : 'No se pudo generar el PDF', 'error');
    }
  };

  return (
    <>
      <Encabezado titulo="Reportes" subtitulo={nombreMes(mes)}>
        <SelectorMes valor={mes} onCambiar={setMes} />
        <button className="btn" type="button" onClick={exportarPdf} disabled={cargando || !datosActuales}>Generar PDF</button>
      </Encabezado>
      {cargando && <Vacio texto="Cargando reporte…" />}
      {r && <>
        <div className="datos">
          <Dato titulo="Alumnos activos" valor={r.alumnosActivos} />
          <Dato titulo="Cuotas pagadas" valor={r.cuotasPagadas} tono="pos" />
          <Dato titulo="Cuotas pendientes" valor={r.cuotasPendientes} />
          <Dato titulo="Ingresos" valor={dinero(r.ingresos)} tono="pos" />
          <Dato titulo="Egresos" valor={dinero(r.egresos)} tono="neg" />
          <Dato titulo="Beneficio" valor={dinero(r.beneficio)} grande />
        </div>
        <div className="dos-col">
          <section className="panel">
            <h3>Últimos 6 meses</h3>
            {r.serie.map((s) => (
              <div className="barras" key={s.mes}>
                <span>{nombreMes(s.mes).slice(0, 3)} {s.mes.slice(2, 4)}</span>
                <div><i className="in" style={{ width: (s.ingresos / max) * 100 + '%' }} /><i className="out" style={{ width: (s.egresos / max) * 100 + '%' }} /></div>
                <small className={s.ingresos - s.egresos < 0 ? 'neg' : 'pos'}>{dinero(s.ingresos - s.egresos)}</small>
              </div>
            ))}
            <p className="leyenda"><i className="punto in" /> Ingresos <i className="punto out" /> Egresos</p>
          </section>
          <section className="panel">
            <h3>Ingresos por medio de pago</h3>
            {r.ingresosPorMedio.map((x) => <p className="linea" key={x.medioPago}><span>{MEDIOS[x.medioPago]}</span><b>{dinero(x.total)}</b></p>)}
            {!r.ingresosPorMedio.length && <p className="tenue">Sin ingresos este mes</p>}
            <h3>Egresos por categoría</h3>
            {r.egresosPorCategoria.map((x) => <p className="linea" key={x.categoria}><span>{x.categoria}</span><b>{dinero(x.total)}</b></p>)}
            {!r.egresosPorCategoria.length && <p className="tenue">Sin egresos este mes</p>}
          </section>
        </div>
      </>}
    </>
  );
}
