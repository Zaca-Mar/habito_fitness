import { ReactNode, useState } from 'react';
import { useAuth } from '../auth';
import AdminPage from './admin/AdminPage';
import AlumnosPage from './alumnos/AlumnosPage';
import CajaPage from './caja/CajaPage';
import CuotasPage from './cuotas/CuotasPage';
import ReportesPage from './reportes/ReportesPage';

interface Pagina { clave: string; etiqueta: string; vista: ReactNode }

export default function Shell() {
  const { usuario, salir } = useAuth();
  const todas: Pagina[] = [
    { clave: 'cuotas', etiqueta: 'Cuotas', vista: <CuotasPage /> },
    { clave: 'alumnos', etiqueta: 'Alumnos', vista: <AlumnosPage /> },
    { clave: 'caja', etiqueta: 'Caja', vista: <CajaPage /> },
    { clave: 'reportes', etiqueta: 'Reportes', vista: <ReportesPage /> },
    { clave: 'admin', etiqueta: 'Ajustes', vista: <AdminPage /> },
  ];
  const paginas = todas;
  const [actual, setActual] = useState('cuotas');

  return (
    <div className="shell">
      <aside>
        <img src="/logo.png" alt="Habito Fitness" className="logo" />
        <nav>{paginas.map((p) => (
          <button key={p.clave} className={actual === p.clave ? 'activo' : ''} onClick={() => setActual(p.clave)}><span>{p.etiqueta}</span></button>
        ))}</nav>
        <div className="yo">
          <div><b>{usuario?.nombre}</b><small>{usuario?.rol === 'admin' ? 'Administrador' : 'Profe'}</small></div>
          <button type="button" onClick={salir}>Cerrar sesión</button>
        </div>
      </aside>
      <main>{paginas.find((p) => p.clave === actual)?.vista}</main>
    </div>
  );
}
