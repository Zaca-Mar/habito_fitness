export const dinero = (n: number | null | undefined) => '$ ' + Number(n ?? 0).toLocaleString('es-AR', { maximumFractionDigits: 2 });
export const fecha = (f: string) => new Date(f).toLocaleDateString('es-AR');
export const mesActual = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
export const nombreMes = (m: string) => { const [y, mm] = m.split('-').map(Number); return new Date(y, mm - 1, 1).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }); };
