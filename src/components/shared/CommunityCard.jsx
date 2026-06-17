import { Hash, LogOut, UserPlus, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { compactNumber } from "../../utils/format.js";

export default function CommunityCard({ community, wide = false, onToggleJoin }) {
  return (
    <article className={`ce-card overflow-hidden transition hover:border-blue-200 ${wide ? "sm:grid sm:grid-cols-[220px_1fr]" : ""}`}>
      <div
        className="h-28 bg-cover bg-center sm:h-full"
        style={{ backgroundImage: `linear-gradient(135deg, rgba(37,99,235,.82), rgba(15,23,42,.52)), url(${community.cover})` }}
      />
      <div className="p-4">
        <Link to={`/comunidade/${community.id}`} className="flex items-start gap-3">
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-card text-sm font-extrabold ${community.accent}`}>
            {community.initials}
          </span>
          <span className="min-w-0">
            <h3 className="truncate text-base font-extrabold text-slate-950">{community.name}</h3>
            <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-600">{community.description}</p>
          </span>
        </Link>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-card bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-600">
            <Users size={13} /> {compactNumber(community.members)} membros
          </span>
          <span className="inline-flex items-center gap-1 rounded-card bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> {compactNumber(community.online)} online
          </span>
          <span className="inline-flex items-center gap-1 rounded-card bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-brand-blue">
            <Hash size={13} /> {community.category}
          </span>
        </div>
        <div className="mt-4 flex gap-2">
          <button onClick={() => onToggleJoin?.(community)} className={community.joined ? "ce-chip" : "ce-primary-button"}>
            {community.joined ? <LogOut size={16} /> : <UserPlus size={16} />}
            {community.joined ? "Sair" : "Entrar"}
          </button>
          <Link to={`/comunidade/${community.id}`} className="ce-chip">Abrir comunidade</Link>
        </div>
      </div>
    </article>
  );
}
