export type Rol = 'admin' | 'staff' | 'profe';
export type MedioPago = 'efectivo' | 'transferencia';
export const MEDIOS: Record<MedioPago, string> = { efectivo: 'Efectivo', transferencia: 'Transferencia' };

export interface Sesion { id: number; nombre: string; email: string; rol: Rol }
export interface Alumno { id: number; telefono: string|null ; nombre: string; apellido: string; activo: boolean ; fechaIngreso: string | null; edad: number | null }
export interface FilaCuota { alumnoId: number; telefono: string | null; nombre: string; apellido: string; activo: boolean; cuotaId: number | null; monto: number | null; estado: 'pendiente' | 'pagada' | null; fechaPago: string | null }
export interface Movimiento { id: number; tipo: 'ingreso' | 'egreso'; monto: number; medioPago: MedioPago; categoria: string; descripcion: string | null; fecha: string; cuotaId: number | null; usuario: { nombre: string } }
export interface Caja { total: number; porMedio: { medioPago: MedioPago; saldo: number }[] }
export interface UsuarioSistema { id: number; nombre: string; email: string; rol: Rol; activo: boolean }
export interface Reporte {
  mes: string; alumnosActivos: number; cuotasPagadas: number; cuotasPendientes: number;
  ingresos: number; egresos: number; beneficio: number;
  ingresosPorMedio: { medioPago: MedioPago; total: number }[];
  egresosPorCategoria: { categoria: string; total: number }[];
  serie: { mes: string; ingresos: number; egresos: number }[];
}
