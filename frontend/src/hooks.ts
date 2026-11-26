import { useCallback } from 'react';
import { useAviso } from './componentes/Avisos';

/** Ejecuta una acción, muestra el resultado como aviso y recarga la pantalla. */
export function useEjecutar(recargar: () => void) {
  const avisar = useAviso();
  return useCallback(async (accion: () => Promise<unknown>, exito?: string) => {
    try { await accion(); if (exito) avisar(exito); recargar(); return true; }
    catch (e) { avisar((e as Error).message, 'error'); return false; }
  }, [avisar, recargar]);
}
