import { BookOpen, CalendarDays, Home, MessageCircle, Users, Zap } from "lucide-react";
import { NavLink } from "react-router-dom";

const items = [
  { to: "/home", label: "Início", icon: Home },
  { to: "/materiais", label: "Materiais", icon: BookOpen },
  { to: "/comunidades", label: "Comunidades", icon: Users },
  { to: "/mensagens", label: "Chat", icon: MessageCircle },
  { to: "/planner", label: "Agenda", icon: CalendarDays },
  { to: "/flashcards", label: "Cards", icon: Zap }
];

export default function MobileNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-6 border-t border-slate-200 bg-white/95 px-1 py-2 backdrop-blur-xl lg:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-bold ${
                isActive ? "bg-blue-50 text-brand-blue" : "text-slate-500"
              }`
            }
          >
            <Icon size={17} />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
