import { FormEvent, useCallback, useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../auth';
import { useAviso } from '../../componentes/Avisos';
import Modal from '../../componentes/Modal';
import { Encabezado, Insignia } from '../../componentes/ui';
import { useEjecutar } from '../../hooks';
import { Rol, UsuarioSistema } from '../../tipos';

export default function AdminPage() {
  const { usuario: yo } = useAuth();
  const esAdmin = yo?.rol === 'admin';
  const avisar = useAviso();
  const [monto, setMonto] = useState('');
  const [usuarios, setUsuarios] = useState<UsuarioSistema[]>([]);
  const [nuevo, setNuevo] = useState(false);
  const [f, setF] = useState({ nombre: '', email: '', password: '', rol: 'staff' as Rol });

  const cargar = useCallback(() => {
    api.get<{ cuotaMonto: number }>('/configuracion').then((c) => setMonto(String(c.cuotaMonto))).catch((e) => avisar(e.message, 'error'));
    if (esAdmin) api.get<UsuarioSistema[]>('/usuarios').then(setUsuarios).catch(() => {});
  }, [avisar, esAdmin]);
  useEffect(() => { cargar(); }, [cargar]);
  const ejecutar = useEjecutar(cargar);

  const crear = async (e: FormEvent) => {
    e.preventDefault();
    if (await ejecutar(() => api.post('/usuarios', f), 'Usuario creado')) { setNuevo(false); setF({ nombre: '', email: '', password: '', rol: 'staff' }); }
  };
  const cambiarClave = (u: UsuarioSistema) => { const p = prompt(`Nueva contraseña para ${u.nombre} (mín. 10 caracteres):`); if (p) ejecutar(() => api.put('/usuarios/' + u.id, { password: p }), 'Contraseña cambiada'); };

  return (
    <>
      <Encabezado titulo="Ajustes" subtitulo={esAdmin ? 'Cuota y usuarios del sistema' : 'Cuota mensual'} />
      <section className="panel">
        <h3>Cuota mensual</h3>
        <p className="tenue">Monto fijo para todos los alumnos. Se aplica a las cuotas que generes desde ahora; las anteriores no cambian.</p>
        <div className="fila-form"><input type="number" min="0" value={monto} onChange={(e) => setMonto(e.target.value)} /><button className="btn" onClick={() => ejecutar(() => api.put('/configuracion', { cuotaMonto: Number(monto) }), 'Monto guardado')}>Guardar</button></div>
      </section>
      {esAdmin && (
        <>
          <div className="encabezado sec"><h2>Usuarios</h2><button className="btn" onClick={() => setNuevo(true)}>+ Nuevo usuario</button></div>
          <div className="tabla-caja"><table>
            <thead><tr><th>Nombre</th><th>Email</th><th>Rol</th><th>Estado</th><th /></tr></thead>
            <tbody>{usuarios.map((u) => (
              <tr key={u.id}>
                <td><b>{u.nombre}</b></td><td>{u.email}</td><td>{u.rol === 'admin' ? 'Administrador' : 'Profe'}</td>
                <td><Insignia tono={u.activo ? 'ok' : 'gris'}>{u.activo ? 'Activo' : 'Desactivado'}</Insignia></td>
                <td className="acciones"><button onClick={() => cambiarClave(u)}>Cambiar clave</button>
                  {u.id !== yo?.id && <button className={u.activo ? 'peligro' : ''} onClick={() => ejecutar(() => api.put('/usuarios/' + u.id, { activo: !u.activo }))}>{u.activo ? 'Desactivar' : 'Activar'}</button>}</td>
              </tr>
            ))}</tbody>
          </table></div>
          {nuevo && (
            <Modal titulo="Nuevo usuario" onCerrar={() => setNuevo(false)}>
              <form className="form" onSubmit={crear}>
                <label>Nombre<input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required autoFocus /></label>
                <label>Email<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></label>
                <label>Contraseña (mín. 10 caracteres)<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} minLength={10} required /></label>
                <label>Rol<select value={f.rol} onChange={(e) => setF({ ...f, rol: e.target.value as Rol })}><option value="staff">Profe</option><option value="admin">Administrador</option></select></label>
                <footer><button type="button" className="btn suave" onClick={() => setNuevo(false)}>Cancelar</button><button className="btn">Crear</button></footer>
              </form>
            </Modal>
          )}
        </>
      )}
    </>
  );
}