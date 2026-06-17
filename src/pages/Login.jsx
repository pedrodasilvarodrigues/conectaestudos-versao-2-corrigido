import { GraduationCap } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signIn(email, password);
      navigate(location.state?.from || "/home", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setLoading(true);
    setError("");
    try {
      await signIn("demo@conectaestudos.local", "demo-local");
      navigate(location.state?.from || "/home", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-md">
        <Link to="/" className="mb-6 flex justify-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-card bg-brand-blue text-white">
            <GraduationCap />
          </span>
        </Link>
        <div className="ce-card p-6">
          <h1 className="text-center text-2xl font-extrabold">Entrar no ConectaEstudos</h1>
          <p className="mt-2 text-center text-sm text-slate-500">Continue sua rotina, veja comunidades e acompanhe seus materiais.</p>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">E-mail</span>
              <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" placeholder="voce@email.com" />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Senha</span>
              <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" placeholder="Digite sua senha" />
            </label>
            {error ? <p className="rounded-card bg-rose-50 p-3 text-sm font-bold text-rose-700">{error}</p> : null}
            <button className="ce-primary-button flex h-11 w-full" disabled={loading}>{loading ? "Entrando..." : "Entrar"}</button>
          </form>
          <button type="button" className="ce-chip mt-3 h-11 w-full justify-center" onClick={handleDemoLogin} disabled={loading}>
            Modo demonstracao
          </button>
          <div className="mt-4 flex items-center justify-between text-sm">
            <Link to="/esqueci-minha-senha" className="font-bold text-brand-blue">Esqueci minha senha</Link>
            <Link to="/cadastro" className="font-bold text-slate-600">Criar conta</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
