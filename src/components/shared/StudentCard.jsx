import { BookOpen, CalendarDays, Layers, User } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";

const quickActions = [
  { title: "Meu perfil", meta: "Foto, bio e publicacoes", to: "/configuracoes", icon: User },
  { title: "Materiais", meta: "Biblioteca da comunidade", to: "/materiais", icon: BookOpen },
  { title: "Planner", meta: "Tarefas e revisoes", to: "/planner", icon: CalendarDays },
  { title: "Flashcards", meta: "Revisao ativa", to: "/flashcards", icon: Layers }
];

export default function StudentCard() {
  const { profile } = useAuth();
  const avatar = profile?.avatar_url || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80";
  const cover = profile?.cover_url || "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80";

  return (
    <aside className="space-y-4">
      <section className="ce-card overflow-hidden">
        <div
          className="h-20 bg-cover bg-center"
          style={{ backgroundImage: `linear-gradient(120deg, rgba(37,99,235,.92), rgba(22,163,74,.65)), url(${cover})` }}
        />
        <div className="p-4 pt-0">
          <img src={avatar} alt={`Foto de ${profile?.full_name || "Estudante"}`} className="-mt-9 h-20 w-20 rounded-full border-4 border-white object-cover" />
          <h2 className="mt-2 text-lg font-extrabold text-slate-950">{profile?.full_name || "Seu perfil de estudante"}</h2>
          <p className="mt-1 text-sm leading-5 text-slate-500">{profile?.grade || "Organize seu ritmo"} • {profile?.academic_goal || "ConectaEstudos"}</p>
          <div className="mt-4 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between text-sm font-bold">
              <span>Perfil academico</span>
              <span className="text-brand-blue">{profile?.education_stage || "ativo"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="ce-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-950">Seu espaco</h3>
          <Link to={profile?.id ? `/perfil/${profile.id}` : "/configuracoes"} className="text-xs font-extrabold text-brand-blue">ver perfil</Link>
        </div>
        <div className="space-y-2">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.title} to={item.to} className="flex items-center gap-3 rounded-card p-2 transition hover:bg-slate-50">
                <span className="grid h-10 w-10 place-items-center rounded-card bg-blue-50 text-brand-blue">
                  <Icon size={18} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-slate-800">{item.title}</span>
                  <span className="block truncate text-xs text-slate-500">{item.meta}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
