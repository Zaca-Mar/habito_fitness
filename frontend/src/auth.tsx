import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { api, fijarToken, refrescar } from './api';
import type { Sesion } from './tipos';

interface Ctx { usuario: Sesion | null; cargando: boolean; entrar: (email: string, password: string) => Promise<void>; salir: () => Promise<void> }
const AuthCtx = createContext<Ctx>(null!);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Sesion | null>(null);
  const [cargando, setCargando] = useState(true);
  useEffect(() => { refrescar().then(setUsuario).finally(() => setCargando(false)); }, []);

  const entrar = async (email: string, password: string) => {
    const d = await api.post<{ accessToken: string; user: Sesion }>('/auth/login', { email, password });
    fijarToken(d.accessToken);
    setUsuario(d.user);
  };
  const salir = async () => { await api.post('/auth/logout'); fijarToken(null); setUsuario(null); };
  return <AuthCtx.Provider value={{ usuario, cargando, entrar, salir }}>{children}</AuthCtx.Provider>;
}
