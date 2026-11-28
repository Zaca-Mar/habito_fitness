import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api';
import { useAviso } from '../../componentes/Avisos';
import { Encabezado, Insignia, Vacio } from '../../componentes/ui';
import { useEjecutar } from '../../hooks';
import type { Alumno } from '../../tipos';
import FormAlumno, { DatosAlumno } from './FormAlumno';

export default function AlumnosPage() {
  const avisar = useAviso();
  const [filas, setFilas] = useState<Alumno[]>([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState<Alumno | 'nuevo' | null>(null);

  const cargar = useCallback(() => { api.get<Alumno[]>('/alumnos?limite=200&q=' + encodeURIComponent(q)).then(setFilas).catch((e) => avisar(e.message, 'error')); }, [q, avisar]);
  useEffect(() => { cargar(); }, [cargar]);
  const ejecutar = useEjecutar(cargar);

  const guardar = (d: DatosAlumno) => form === 'nuevo'
    ? ejecutar(() => api.post('/alumnos', d), 'Alumno agregado')
    : ejecutar(() => api.put('/alumnos/' + (form as Alumno).id, d), 'Alumno actualizado');
  const eliminar = (a: Alumno) => confirm(`¿Eliminar a ${a.apellido} ${a.nombre}?`) && ejecutar(() => api.del('/alumnos/' + a.id), 'Alumno eliminado');

  return (
    <>
      <Encabezado titulo="Alumnos" subtitulo={`${filas.length} registrados`}><button className="btn" onClick={() => setForm('nuevo')}>+ Nuevo alumno</button></Encabezado>
      <input className="buscador" placeholder="Buscar por nombre o apellido…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="tabla-caja"><table>
        <thead><tr><th>Alumno</th><th>Teléfono</th><th>Edad</th><th>Ingreso</th><th>Estado</th><th /></tr></thead>
        <tbody>{filas.map((a) => (
          <tr key={a.id}>
            <td><b>{a.apellido}</b> {a.nombre}</td>
            <td>{a.telefono ?? '—'}</td>
            <td>{a.edad ?? '—'}</td>
            <td>{a.fechaIngreso ? a.fechaIngreso.split('-').reverse().join('/') : '—'}</td>
            <td><Insignia tono={a.activo ? 'ok' : 'gris'}>{a.activo ? 'Activo' : 'Inactivo'}</Insignia></td>
            <td className="acciones"><button onClick={() => setForm(a)}>Editar</button><button className="peligro" onClick={() => eliminar(a)}>Eliminar</button></td>
          </tr>
        ))}</tbody>
      </table>{!filas.length && <Vacio texto="No hay alumnos para mostrar" />}</div>
      {form && <FormAlumno inicial={form === 'nuevo' ? undefined : form} onGuardar={guardar} onCerrar={() => setForm(null)} />}
    </>
  );
}