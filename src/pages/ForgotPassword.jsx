import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { ErrorState, SuccessState } from "../components/shared/AsyncState.jsx";

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await resetPassword(email);
      setSuccess("Enviamos um link de redefinicao para seu e-mail.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={handleSubmit} className="ce-card w-full max-w-md p-6">
        <h1 className="text-2xl font-extrabold">Recuperar senha</h1>
        <p className="mt-2 text-sm text-slate-500">Informe o e-mail cadastrado para receber o link de redefinicao.</p>
        <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="mt-5 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" placeholder="voce@email.com" />
        <div className="mt-4 space-y-3">
          {error ? <ErrorState message={error} /> : null}
          <SuccessState message={success} />
        </div>
        <button className="ce-primary-button mt-4 w-full">Enviar link</button>
        <Link to="/login" className="mt-4 block text-center text-sm font-bold text-brand-blue">Voltar ao login</Link>
      </form>
    </main>
  );
}
