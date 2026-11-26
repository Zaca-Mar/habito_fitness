import { AvisosProvider } from './componentes/Avisos';
import { AuthProvider, useAuth } from './auth';
import Login from './paginas/Login';
import Shell from './paginas/Shell';

function Raiz() {
  const { usuario, cargando } = useAuth();
  if (cargando) return <div className="cargando">Cargando…</div>;
  return usuario ? <Shell /> : <Login />;
}

export default function App() {
  return <AvisosProvider><AuthProvider><Raiz /></AuthProvider></AvisosProvider>;
}
