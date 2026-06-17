import { GraduationCap } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    educationStage: "medio",
    grade: "2 ano EM",
    schoolName: "",
    academicGoal: "ENEM"
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await signUp(form);
      setMessage("Conta criada. Se a confirmacao por e-mail estiver ativa, confirme antes de entrar.");
      setTimeout(() => navigate("/login"), 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-2xl">
        <Link to="/" className="mb-6 flex items-center justify-center gap-3 text-lg font-extrabold">
          <span className="grid h-10 w-10 place-items-center rounded-card bg-brand-blue text-white"><GraduationCap /></span>
          ConectaEstudos
        </Link>
        <div className="ce-card p-6">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-brand-blue">Cadastro</p>
          <h1 className="text-2xl font-extrabold">Monte sua comunidade de estudos</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Seu feed sera personalizado por etapa, escola, materias e objetivos academicos.</p>
          <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Nome completo</span>
              <input value={form.fullName} onChange={(event) => updateField("fullName", event.target.value)} required className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">E-mail</span>
              <input value={form.email} onChange={(event) => updateField("email", event.target.value)} type="email" required className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Senha</span>
              <input value={form.password} onChange={(event) => updateField("password", event.target.value)} type="password" required minLength={6} className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Escola</span>
              <input value={form.schoolName} onChange={(event) => updateField("schoolName", event.target.value)} className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Etapa</span>
              <select value={form.educationStage} onChange={(event) => updateField("educationStage", event.target.value)} className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue">
                <option value="fundamental">Ensino fundamental</option>
                <option value="medio">Ensino medio</option>
                <option value="tecnico">Curso tecnico</option>
                <option value="vestibular">Vestibular</option>
                <option value="enem">ENEM</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Serie/modulo</span>
              <input value={form.grade} onChange={(event) => updateField("grade", event.target.value)} className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" />
            </label>
            {error ? <p className="rounded-card bg-rose-50 p-3 text-sm font-bold text-rose-700 sm:col-span-2">{error}</p> : null}
            {message ? <p className="rounded-card bg-emerald-50 p-3 text-sm font-bold text-emerald-700 sm:col-span-2">{message}</p> : null}
            <button className="ce-primary-button mt-2 flex h-11 sm:col-span-2" disabled={loading}>{loading ? "Criando..." : "Criar conta"}</button>
          </form>
        </div>
      </section>
    </main>
  );
}
