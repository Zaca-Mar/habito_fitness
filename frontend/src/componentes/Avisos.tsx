import { createContext, ReactNode, useCallback, useContext, useState } from 'react';

type Tipo = 'ok' | 'error';
const Ctx = createContext<(mensaje: string, tipo?: Tipo) => void>(() => {});
export const useAviso = () => useContext(Ctx);

export function AvisosProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<{ id: number; mensaje: string; tipo: Tipo }[]>([]);
  const avisar = useCallback((mensaje: string, tipo: Tipo = 'ok') => {
    const id = Math.random();
    setItems((x) => [...x, { id, mensaje, tipo }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 3500);
  }, []);
  return (
    <Ctx.Provider value={avisar}>
      {children}
      <div className="avisos">{items.map((i) => <div key={i.id} className={'aviso ' + i.tipo}>{i.mensaje}</div>)}</div>
    </Ctx.Provider>
  );
}
