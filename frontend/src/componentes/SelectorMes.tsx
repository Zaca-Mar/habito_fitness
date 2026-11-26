import { useEffect, useRef, useState } from 'react';
import { mesActual } from '../formato';

const CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const clave = (y: number, m: number) => { const d = new Date(y, m - 1, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

/** Selector de mes: flechas para ir al anterior/siguiente y una grilla para saltar a cualquier mes. */
export default function SelectorMes({ valor, onCambiar }: { valor: string; onCambiar: (mes: string) => void }) {
  const [y, m] = valor.split('-').map(Number);
  const [abierto, setAbierto] = useState(false);
  const [anio, setAnio] = useState(y);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    return () => document.removeEventListener('mousedown', fuera);
  }, [abierto]);

  const elegir = (mes: string) => { onCambiar(mes); setAbierto(false); };

  return (
    <div className="selector-mes" ref={ref}>
      <button className="flecha" onClick={() => onCambiar(clave(y, m - 1))} aria-label="Mes anterior">‹</button>
      <button className="etiqueta" onClick={() => { setAnio(y); setAbierto(!abierto); }}>{LARGOS[m - 1]} {y}</button>
      <button className="flecha" onClick={() => onCambiar(clave(y, m + 1))} aria-label="Mes siguiente">›</button>
      {abierto && (
        <div className="mes-popover">
          <div className="mes-anio"><button onClick={() => setAnio(anio - 1)}>‹</button><b>{anio}</b><button onClick={() => setAnio(anio + 1)}>›</button></div>
          <div className="mes-grilla">
            {CORTOS.map((nombre, i) => { const v = clave(anio, i + 1); return <button key={v} className={v === valor ? 'activo' : ''} onClick={() => elegir(v)}>{nombre}</button>; })}
          </div>
          <button className="mes-hoy" onClick={() => elegir(mesActual())}>Ir al mes actual</button>
        </div>
      )}
    </div>
  );
}
