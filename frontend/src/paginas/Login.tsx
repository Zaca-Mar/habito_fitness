import { FormEvent, useState } from 'react';
import { useAuth } from '../auth';

export default function Login() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault(); setError(''); setEnviando(true);
    try { await entrar(email, password); } catch (err) { setError((err as Error).message); } finally { setEnviando(false); }
  };
  return (
    <div className="login">
      <form className="login-tarjeta" onSubmit={enviar}>
        <img src="/logo.png" alt="Habito Fitness" />
        <p className="sub">Gestión del gimnasio</p>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
        <label>Contraseña<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn grande" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
    </div>
  );
}
