import type { Sesion } from './tipos';

let token: string | null = null;
export const fijarToken = (t: string | null) => { token = t; };

const crudo = (ruta: string, metodo: string, cuerpo?: unknown) =>
  fetch('/api' + ruta, {
    method: metodo, credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });

export async function refrescar(): Promise<Sesion | null> {
  const r = await crudo('/auth/refresh', 'POST', {});
  if (!r.ok) return null;
  const d = await r.json();
  token = d.accessToken;
  return d.user;
}

async function llamar<T>(ruta: string, metodo: string, cuerpo?: unknown): Promise<T> {
  let r = await crudo(ruta, metodo, cuerpo);
  if (r.status === 401 && !ruta.startsWith('/auth/') && (await refrescar())) r = await crudo(ruta, metodo, cuerpo);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((Array.isArray(d.message) ? d.message[0] : d.message) || 'Error inesperado');
  return d as T;
}

export const api = {
  get: <T,>(r: string) => llamar<T>(r, 'GET'),
  post: <T,>(r: string, b: unknown = {}) => llamar<T>(r, 'POST', b),
  put: <T,>(r: string, b: unknown) => llamar<T>(r, 'PUT', b),
  del: <T,>(r: string) => llamar<T>(r, 'DELETE'),
};
