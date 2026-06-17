import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { ErrorState, SuccessState } from "../components/shared/AsyncState.jsx";

export default function ResetPassword() {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await updatePassword(password);
      setSuccess("Senha atualizada com sucesso.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={handleSubmit} className="ce-card w-full max-w-md p-6">
        <h1 className="text-2xl font-extrabold">Redefinir senha</h1>
        <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required minLength={6} className="mt-5 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" placeholder="Nova senha" />
        <div className="mt-4 space-y-3">
          {error ? <ErrorState message={error} /> : null}
          <SuccessState message={success} />
        </div>
        <button className="ce-primary-button mt-4 w-full">Salvar nova senha</button>
        <Link to="/login" className="mt-4 block text-center text-sm font-bold text-brand-blue">Entrar</Link>
      </form>
    </main>
  );
}
