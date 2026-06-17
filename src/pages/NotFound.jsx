import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <p className="text-sm font-extrabold text-brand-blue">404</p>
        <h1 className="mt-2 text-3xl font-extrabold">Pagina nao encontrada</h1>
        <p className="mt-2 text-slate-600">Esse caminho nao existe no ConectaEstudos.</p>
        <Link to="/home" className="ce-primary-button mt-6">Voltar para home</Link>
      </div>
    </main>
  );
}
