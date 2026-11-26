import { ReactNode } from 'react';

export const Insignia = ({ tono, children }: { tono: 'ok' | 'aviso' | 'gris' | 'error'; children: ReactNode }) => <span className={'insignia ' + tono}>{children}</span>;

export const Dato = ({ titulo, valor, tono, grande }: { titulo: string; valor: ReactNode; tono?: 'pos' | 'neg'; grande?: boolean }) => (
  <div className={'dato' + (grande ? ' grande' : '')}><span>{titulo}</span><b className={tono}>{valor}</b></div>
);

export const Encabezado = ({ titulo, subtitulo, children }: { titulo: string; subtitulo?: string; children?: ReactNode }) => (
  <div className="encabezado"><div><h1>{titulo}</h1>{subtitulo && <p>{subtitulo}</p>}</div><div className="acciones-enc">{children}</div></div>
);

export const Vacio = ({ texto }: { texto: string }) => <div className="vacio">{texto}</div>;
