import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api';
import { useAviso } from '../../componentes/Avisos';
import SelectorMes from '../../componentes/SelectorMes';
import { Dato, Encabezado, Insignia, Vacio } from '../../componentes/ui';
import { dinero, mesActual, nombreMes } from '../../formato';
import { useEjecutar } from '../../hooks';
import type { FilaCuota, MedioPago } from '../../tipos';
import ModalCobro from './ModalCobro';

type Filtro = 'todos' | 'pendiente' | 'pagada' | 'sin';

export default function CuotasPage() {
  const avisar = useAviso();
  const [mes, setMes] = useState(mesActual());
  const [filas, setFilas] = useState<FilaCuota[]>([]);
  const [cobrando, setCobrando] = useState<FilaCuota | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todos');

  const cargar = useCallback(() => { api.get<FilaCuota[]>('/cuotas?periodo=' + mes).then(setFilas).catch((e) => avisar(e.message, 'error')); }, [mes, avisar]);
  useEffect(() => { cargar(); }, [cargar]);
  const ejecutar = useEjecutar(cargar);

  const pagadas = filas.filter((f) => f.estado === 'pagada');
  const pendientes = filas.filter((f) => f.estado === 'pendiente');
  const sin = filas.filter((f) => !f.cuotaId && f.activo);
  const visibles = filas.filter((f) => filtro === 'todos' || (filtro === 'sin' ? !f.cuotaId : f.estado === filtro));
  const recaudado = pagadas.reduce((s, f) => s + (f.monto ?? 0), 0);

  const cobrar = (medioPago: MedioPago) => {
    const fila = cobrando;
    setCobrando(null);
    if (fila) ejecutar(() => api.post(`/cuotas/${fila.cuotaId}/pagar`, { medioPago }), 'Cuota cobrada');
  };

  const generar = async () => {
    try { const r = await api.post<{ creadas: number }>('/cuotas/generar', { periodo: mes }); avisar(`Cuotas creadas: ${r.creadas}`); cargar(); }
    catch (e) { avisar((e as Error).message, 'error'); }
  };

  return (
    <>
      <Encabezado titulo="Cuotas" subtitulo={nombreMes(mes)}>
        <SelectorMes valor={mes} onCambiar={setMes} />
        <button className="btn" onClick={generar}>Generar cuotas del mes</button>
      </Encabezado>
      <div className="datos">
        <Dato titulo="Pagadas" valor={pagadas.length} tono="pos" />
        <Dato titulo="Pendientes" valor={pendientes.length} />
        <Dato titulo="Sin generar" valor={sin.length} />
        <Dato titulo="Recaudado" valor={dinero(recaudado)} grande />
      </div>
      <div className="barra">
        <div className="chips">{([['todos', 'Todos'], ['pendiente', 'Pendientes'], ['pagada', 'Pagadas'], ['sin', 'Sin generar']] as [Filtro, string][]).map(([k, l]) => (
          <button key={k} className={filtro === k ? 'chip activo' : 'chip'} onClick={() => setFiltro(k)}>{l}</button>
        ))}</div>
      </div>
      <div className="tabla-caja"><table>
        <thead><tr><th>Alumno</th><th>Teléfono</th><th>Monto</th><th>Estado</th><th /></tr></thead>
        <tbody>{visibles.map((f) => (
          <tr key={f.alumnoId}>
            <td><b>{f.apellido}</b> {f.nombre}{!f.activo && <> <Insignia tono="gris">Inactivo</Insignia></>}</td><td>{f.telefono ?? '—'}</td><td>{f.monto ? dinero(f.monto) : '—'}</td>
            <td>{!f.cuotaId ? <Insignia tono="gris">Sin generar</Insignia> : f.estado === 'pagada' ? <Insignia tono="ok">Pagada</Insignia> : <Insignia tono="aviso">Pendiente</Insignia>}</td>
            <td className="acciones">
              {!f.cuotaId && !f.activo && <button className="primario" onClick={() => ejecutar(() => api.post(`/cuotas/generar/${f.alumnoId}`, { periodo: mes }), 'Cuota generada')}>Generar cuota</button>}
              {f.estado === 'pendiente' && <button className="primario" onClick={() => setCobrando(f)}>Cobrar</button>}
              {f.estado === 'pagada' && <button onClick={() => confirm('¿Anular el pago? Se elimina el ingreso en caja.') && ejecutar(() => api.post(`/cuotas/${f.cuotaId}/anular-pago`), 'Pago anulado')}>Anular pago</button>}
              {f.cuotaId && <button className="peligro" onClick={() => confirm('¿Eliminar esta cuota?') && ejecutar(() => api.del('/cuotas/' + f.cuotaId), 'Cuota eliminada')}>Eliminar</button>}
            </td>
          </tr>
        ))}</tbody>
      </table>{!visibles.length && <Vacio texto="No hay alumnos para este filtro" />}</div>
      {cobrando && <ModalCobro fila={cobrando} onElegir={cobrar} onCerrar={() => setCobrando(null)} />}
    </>
  );
}