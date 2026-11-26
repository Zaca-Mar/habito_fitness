import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api';
import { useAviso } from '../../componentes/Avisos';
import SelectorMes from '../../componentes/SelectorMes';
import { Dato, Encabezado, Insignia, Vacio } from '../../componentes/ui';
import { dinero, fecha, mesActual, nombreMes } from '../../formato';
import { useEjecutar } from '../../hooks';
import { Caja, MEDIOS, Movimiento } from '../../tipos';
import FormMovimiento, { DatosMovimiento } from './FormMovimiento';

const fechaActual = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const nombreFecha = (fecha: string) => {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return new Date(anio, mes - 1, dia).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

export default function CajaPage() {
  const avisar = useAviso();
  const [mes, setMes] = useState(mesActual());
  const [dia, setDia] = useState(fechaActual());
  const [filtroDia, setFiltroDia] = useState(false);
  const [filas, setFilas] = useState<Movimiento[]>([]);
  const [caja, setCaja] = useState<Caja>({ total: 0, porMedio: [] });
  const [form, setForm] = useState<Movimiento | 'nuevo' | null>(null);

  const cargar = useCallback(() => {
    if (filtroDia && !dia) setFilas([]);
    else {
      const filtro = filtroDia ? `fecha=${encodeURIComponent(dia)}` : `mes=${encodeURIComponent(mes)}`;
      api.get<Movimiento[]>('/movimientos?' + filtro).then(setFilas).catch((e) => avisar(e.message, 'error'));
    }
    api.get<Caja>('/movimientos/caja').then(setCaja).catch(() => {});
  }, [mes, dia, filtroDia, avisar]);
  useEffect(() => { cargar(); }, [cargar]);
  const ejecutar = useEjecutar(cargar);

  const abrirFiltroDia = () => {
    const hoy = fechaActual();
    setDia(hoy.startsWith(mes) ? hoy : `${mes}-01`);
    setFiltroDia(true);
  };
  const cambiarDia = (fecha: string) => {
    setDia(fecha);
    if (fecha) setMes(fecha.slice(0, 7));
  };

  const guardar = (d: DatosMovimiento) => form === 'nuevo'
    ? ejecutar(() => api.post('/movimientos', d), 'Movimiento registrado')
    : ejecutar(() => api.put('/movimientos/' + (form as Movimiento).id, d), 'Movimiento actualizado');
  const eliminar = (m: Movimiento) => confirm('¿Eliminar este movimiento?' + (m.cuotaId ? ' La cuota vuelve a quedar pendiente.' : '')) && ejecutar(() => api.del('/movimientos/' + m.id), 'Movimiento eliminado');

  return (
    <>
      <Encabezado titulo="Caja" subtitulo="Ingresos y egresos"><button className="btn" onClick={() => setForm('nuevo')}>+ Nuevo movimiento</button></Encabezado>
      <div className="datos">
        <Dato titulo="Dinero en caja" valor={dinero(caja.total)} grande />
        {caja.porMedio.map((x) => <Dato key={x.medioPago} titulo={MEDIOS[x.medioPago]} valor={dinero(x.saldo)} tono={x.saldo < 0 ? 'neg' : undefined} />)}
      </div>
      <div className="barra">
        <h2 className="mes">{filtroDia && dia ? nombreFecha(dia) : filtroDia ? 'Selecciona un día' : nombreMes(mes)}</h2>
        <div className="acciones-enc filtro-caja">
          {filtroDia ? (
            <>
              <label className="inline" htmlFor="fecha-caja">Día</label>
              <input id="fecha-caja" type="date" value={dia} onChange={(e) => cambiarDia(e.target.value)} />
              <button className="btn suave" onClick={() => setFiltroDia(false)}>Ver mes</button>
            </>
          ) : (
            <>
              <SelectorMes valor={mes} onCambiar={setMes} />
              <button className="btn suave" onClick={abrirFiltroDia}>Ver día</button>
            </>
          )}
        </div>
      </div>
      <div className="tabla-caja"><table>
        <thead><tr><th>Fecha</th><th>Tipo</th><th>Categoría</th><th>Detalle</th><th>Medio</th><th className="der">Monto</th><th>Por</th><th /></tr></thead>
        <tbody>{filas.map((m) => (
          <tr key={m.id}>
            <td>{fecha(m.fecha)}</td><td><Insignia tono={m.tipo === 'ingreso' ? 'ok' : 'aviso'}>{m.tipo === 'ingreso' ? 'Ingreso' : 'Egreso'}</Insignia></td>
            <td>{m.categoria}</td><td className="tenue">{m.descripcion}</td><td>{MEDIOS[m.medioPago]}</td>
            <td className={'der ' + (m.tipo === 'ingreso' ? 'pos' : 'neg')}>{m.tipo === 'ingreso' ? '+' : '−'} {dinero(m.monto)}</td>
            <td className="tenue">{m.usuario?.nombre}</td>
            <td className="acciones"><button onClick={() => setForm(m)}>Editar</button><button className="peligro" onClick={() => eliminar(m)}>Eliminar</button></td>
          </tr>
        ))}</tbody>
      </table>{!filas.length && <Vacio texto={filtroDia ? dia ? 'Sin movimientos en este día' : 'Selecciona un día para ver sus movimientos' : 'Sin movimientos este mes'} />}</div>
      {form && <FormMovimiento inicial={form === 'nuevo' ? undefined : form} onGuardar={guardar} onCerrar={() => setForm(null)} />}
    </>
  );
}
