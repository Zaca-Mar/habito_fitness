import { FormEvent, useState } from 'react';
import Modal from '../../componentes/Modal';
import { MEDIOS, MedioPago, Movimiento } from '../../tipos';

export interface DatosMovimiento { tipo: 'ingreso' | 'egreso'; monto: number; medioPago: MedioPago; categoria: string; descripcion?: string; fecha?: string }

export default function FormMovimiento({ inicial, onGuardar, onCerrar }: { inicial?: Movimiento; onGuardar: (d: DatosMovimiento) => Promise<boolean>; onCerrar: () => void }) {
  const [f, setF] = useState({
    tipo: inicial?.tipo ?? 'egreso', monto: inicial ? String(inicial.monto) : '', medioPago: inicial?.medioPago ?? 'efectivo' as MedioPago,
    categoria: inicial?.categoria ?? '', descripcion: inicial?.descripcion ?? '', fecha: inicial ? inicial.fecha.slice(0, 10) : '',
  });
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await onGuardar({ tipo: f.tipo, monto: Number(f.monto), medioPago: f.medioPago, categoria: f.categoria, ...(f.descripcion ? { descripcion: f.descripcion } : {}), ...(f.fecha ? { fecha: f.fecha } : {}) });
    if (ok) onCerrar();
  };
  return (
    <Modal titulo={inicial ? 'Editar movimiento' : 'Nuevo movimiento'} onCerrar={onCerrar}>
      <form className="form" onSubmit={enviar}>
        <div className="seg">{(['egreso', 'ingreso'] as const).map((t) => <button type="button" key={t} className={f.tipo === t ? 'on ' + t : ''} onClick={() => setF({ ...f, tipo: t })}>{t === 'egreso' ? 'Egreso' : 'Ingreso'}</button>)}</div>
        <div className="fila2">
          <label>Monto<input type="number" step="0.01" min="0.01" value={f.monto} onChange={(e) => setF({ ...f, monto: e.target.value })} required autoFocus /></label>
          <label>Medio de pago<select value={f.medioPago} onChange={(e) => setF({ ...f, medioPago: e.target.value as MedioPago })}>{Object.entries(MEDIOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </div>
        <label>Categoría<input placeholder="alquiler, luz, sueldos…" value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value })} required /></label>
        <label>Descripción (opcional)<input value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} /></label>
        <label>Fecha <input type="date" value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></label>
        <footer><button type="button" className="btn suave" onClick={onCerrar}>Cancelar</button><button className="btn">Guardar</button></footer>
      </form>
    </Modal>
  );
}
