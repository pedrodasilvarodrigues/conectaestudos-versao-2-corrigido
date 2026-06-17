import { Bell, BookOpen, CalendarDays, Compass, GraduationCap, Home, LogOut, MessageCircle, Search, Settings, Users, Zap } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";

const navItems = [
  { to: "/home", label: "Início", icon: Home },
  { to: "/explorar", label: "Explorar", icon: Compass },
  { to: "/materiais", label: "Materiais", icon: BookOpen },
  { to: "/comunidades", label: "Comunidades", icon: Users },
  { to: "/mensagens", label: "Chat", icon: MessageCircle },
  { to: "/planner", label: "Agenda", icon: CalendarDays },
  { to: "/flashcards", label: "Cards", icon: Zap }
];

export default function TopNav() {
  const { profile, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link to="/home" className="flex min-w-0 items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-blue text-white shadow-[0_10px_22px_rgba(37,99,235,.18)]">
              <GraduationCap size={24} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-lg font-black leading-tight text-slate-950">ConectaEstudos</span>
              <span className="hidden text-xs font-bold text-slate-500 sm:block">comunidade de estudos</span>
            </span>
          </Link>

          <label className="hidden h-11 min-w-0 flex-1 max-w-xl items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-slate-500 md:flex">
            <Search size={18} />
            <input
              className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
              placeholder="Buscar materiais, comunidades e estudantes"
            />
          </label>

          <div className="flex items-center justify-end gap-1">
            <NavLink to="/notificacoes" className={({ isActive }) => `ce-icon-button ${isActive ? "bg-blue-50 text-brand-blue" : ""}`} title="Notificações">
              <Bell size={19} />
            </NavLink>
            <NavLink to="/configuracoes" className={({ isActive }) => `ce-icon-button ${isActive ? "bg-blue-50 text-brand-blue" : ""}`} title="Configurações">
              <Settings size={19} />
            </NavLink>
            {profile?.avatar_url ? (
              <Link to={`/perfil/${profile.id}`} title={profile.full_name}>
                <img src={profile.avatar_url} alt={profile.full_name} className="h-10 w-10 rounded-full object-cover ring-2 ring-slate-100" />
              </Link>
            ) : null}
            <button className="ce-icon-button" onClick={signOut} title="Sair">
              <LogOut size={19} />
            </button>
          </div>
        </div>

        <label className="flex h-11 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-slate-500 md:hidden">
          <Search size={18} />
          <input className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" placeholder="Buscar no ConectaEstudos" />
        </label>

        <nav className="hidden items-center gap-2 overflow-x-auto pb-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-extrabold transition ${
                    isActive ? "bg-blue-50 text-brand-blue" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                  }`
                }
              >
                <Icon size={17} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
