import { CalendarCheck, ChevronRight, Users } from "lucide-react";
import { Link } from "react-router-dom";

export default function RightRail() {
  return (
    <aside className="space-y-4">
      <section className="ce-card overflow-hidden bg-slate-950 text-white">
        <div
          className="p-4"
          style={{
            backgroundImage:
              "linear-gradient(135deg, rgba(37,99,235,.95), rgba(15,23,42,.86)), url(https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=900&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center"
          }}
        >
          <h2 className="text-xl font-extrabold leading-tight">Estude junto, mesmo estudando de casa</h2>
          <p className="mt-2 text-sm leading-5 text-white/85">Materiais, grupos e rotina conectados em um fluxo social de estudos.</p>
          <Link to="/comunidades" className="mt-4 inline-flex h-9 items-center gap-2 rounded-card bg-white px-3 text-sm font-extrabold text-brand-blue">
            <Users size={16} /> Explorar comunidades
          </Link>
        </div>
      </section>

      <section className="ce-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-950">Atalhos</h2>
          <Link to="/home" className="text-brand-blue"><ChevronRight size={18} /></Link>
        </div>
        <div className="space-y-3">
          <Link to="/materiais" className="flex items-center gap-3 rounded-card p-2 transition hover:bg-slate-50">
            <span className="grid h-10 w-10 place-items-center rounded-card bg-blue-50 text-brand-blue"><Users size={16} /></span>
            <span>
              <span className="block text-sm font-bold text-slate-800">Biblioteca social</span>
              <span className="block text-xs text-slate-500">PDFs, resumos e listas</span>
            </span>
          </Link>
          <Link to="/comunidades" className="flex items-center gap-3 rounded-card p-2 transition hover:bg-slate-50">
            <span className="grid h-10 w-10 place-items-center rounded-card bg-blue-50 text-brand-blue"><Users size={16} /></span>
            <span>
              <span className="block text-sm font-bold text-slate-800">Comunidades</span>
              <span className="block text-xs text-slate-500">Estude com outros alunos</span>
            </span>
          </Link>
          <Link to="/planner" className="flex items-center gap-3 rounded-card p-2 transition hover:bg-slate-50">
            <span className="grid h-10 w-10 place-items-center rounded-card bg-blue-50 text-brand-blue"><CalendarCheck size={16} /></span>
            <span>
              <span className="block text-sm font-bold text-slate-800">Agenda de estudos</span>
              <span className="block text-xs text-slate-500">Planeje tarefas e revisoes</span>
            </span>
          </Link>
        </div>
      </section>
    </aside>
  );
}
