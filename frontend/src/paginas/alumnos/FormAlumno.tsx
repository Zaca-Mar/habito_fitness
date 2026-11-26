import { FormEvent, useState } from 'react';
import Modal from '../../componentes/Modal';
import type { Alumno } from '../../tipos';

export interface DatosAlumno { dni: string; nombre: string; apellido: string; activo?: boolean }

export default function FormAlumno({ inicial, onGuardar, onCerrar }: { inicial?: Alumno; onGuardar: (d: DatosAlumno) => Promise<boolean>; onCerrar: () => void }) {
  const [f, setF] = useState({ dni: inicial?.dni ?? '', nombre: inicial?.nombre ?? '', apellido: inicial?.apellido ?? '', activo: inicial?.activo ?? true });
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await onGuardar(inicial ? f : { dni: f.dni, nombre: f.nombre, apellido: f.apellido });
    if (ok) onCerrar();
  };
  return (
    <Modal titulo={inicial ? 'Editar alumno' : 'Nuevo alumno'} onCerrar={onCerrar}>
      <form className="form" onSubmit={enviar}>
        <label>DNI<input value={f.dni} onChange={(e) => setF({ ...f, dni: e.target.value })} inputMode="numeric" required autoFocus /></label>
        <div className="fila2">
          <label>Nombre<input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required /></label>
          <label>Apellido<input value={f.apellido} onChange={(e) => setF({ ...f, apellido: e.target.value })} required /></label>
        </div>
        {inicial && <label className="check"><input type="checkbox" checked={f.activo} onChange={(e) => setF({ ...f, activo: e.target.checked })} /> Alumno activo</label>}
        <footer><button type="button" className="btn suave" onClick={onCerrar}>Cancelar</button><button className="btn">Guardar</button></footer>
      </form>
    </Modal>
  );
}
