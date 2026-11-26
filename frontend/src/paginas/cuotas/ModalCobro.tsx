import Modal from '../../componentes/Modal';
import { dinero } from '../../formato';
import { FilaCuota, MEDIOS, MedioPago } from '../../tipos';

/** Pregunta con qué medio pagó el alumno; al elegir uno se confirma el cobro. */
export default function ModalCobro({ fila, onElegir, onCerrar }: { fila: FilaCuota; onElegir: (m: MedioPago) => void; onCerrar: () => void }) {
  return (
    <Modal titulo="Cobrar cuota" onCerrar={onCerrar}>
      <div className="cobro-resumen"><b>{fila.apellido} {fila.nombre}</b><span>{dinero(fila.monto)}</span></div>
      <p className="tenue">¿Con qué medio de pago abonó?</p>
      <div className="medios">
        {(Object.keys(MEDIOS) as MedioPago[]).map((k) => <button key={k} onClick={() => onElegir(k)}>{MEDIOS[k]}</button>)}
      </div>
    </Modal>
  );
}
