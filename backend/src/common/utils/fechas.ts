/** Primer y último instante de un mes "AAAA-MM". */
export function rangoDelMes(mes: string) {
  const [y, m] = mes.split('-').map(Number);
  return { desde: new Date(y, m - 1, 1, 0, 0, 0, 0), hasta: new Date(y, m, 0, 23, 59, 59, 999) };
}

/** Primer y último instante de un día "AAAA-MM-DD". */
export function rangoDelDia(fecha: string) {
  const [y, m, d] = fecha.split('-').map(Number);
  return { desde: new Date(y, m - 1, d, 0, 0, 0, 0), hasta: new Date(y, m - 1, d, 23, 59, 59, 999) };
}

/** Mes "AAAA-MM" desplazado n meses hacia atrás. */
export function mesesAtras(mes: string, n: number) {
  const [y, m] = mes.split('-').map(Number);
  const d = new Date(y, m - 1 - n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Período AAAA-MM más reciente cuyo vencimiento ya pasó los días de gracia. Las cuotas pendientes con período menor son morosas. */
export function periodoLimiteMora(hoy: Date, diasGracia: number) {
  const l = new Date(hoy);
  l.setDate(l.getDate() - diasGracia);
  return `${l.getFullYear()}-${String(l.getMonth() + 1).padStart(2, '0')}`;
}
