import { FormEvent, useState } from 'react';
import Modal from '../../componentes/Modal';
import type { Alumno } from '../../tipos';

export interface DatosAlumno { nombre: string; apellido: string; telefono: string; fechaIngreso: string; edad: number; activo?: boolean }

const hoy = () => new Date().toISOString().slice(0, 10);

export default function FormAlumno({ inicial, onGuardar, onCerrar }: { inicial?: Alumno; onGuardar: (d: DatosAlumno) => Promise<boolean>; onCerrar: () => void }) {
  const [f, setF] = useState({
    nombre: inicial?.nombre ?? '',
    apellido: inicial?.apellido ?? '',
    telefono: inicial?.telefono ?? '',
    fechaIngreso: inicial?.fechaIngreso ?? hoy(),
    edad: String(inicial?.edad ?? ''),
    activo: inicial?.activo ?? true,
  });
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const datos = { nombre: f.nombre, apellido: f.apellido, telefono: f.telefono, fechaIngreso: f.fechaIngreso, edad: Number(f.edad) };
    const ok = await onGuardar(inicial ? { ...datos, activo: f.activo } : datos);
    if (ok) onCerrar();
  };
  return (
    <Modal titulo={inicial ? 'Editar alumno' : 'Nuevo alumno'} onCerrar={onCerrar}>
      <form className="form" onSubmit={enviar}>
        <div className="fila2">
          <label>Nombre<input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required autoFocus /></label>
          <label>Apellido<input value={f.apellido} onChange={(e) => setF({ ...f, apellido: e.target.value })} required /></label>
        </div>
        <label>Teléfono<input value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} inputMode="tel" required /></label>
        <div className="fila2">
          <label>Fecha de ingreso<input type="date" value={f.fechaIngreso} onChange={(e) => setF({ ...f, fechaIngreso: e.target.value })} required /></label>
          <label>Edad<input type="number" min={1} max={120} value={f.edad} onChange={(e) => setF({ ...f, edad: e.target.value })} required /></label>
        </div>
        {inicial && <label className="check"><input type="checkbox" checked={f.activo} onChange={(e) => setF({ ...f, activo: e.target.checked })} /> Alumno activo</label>}
        <footer><button type="button" className="btn suave" onClick={onCerrar}>Cancelar</button><button className="btn">Guardar</button></footer>
      </form>
    </Modal>
  );
}