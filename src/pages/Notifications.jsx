import { CheckCheck, MessageCircle, ThumbsUp, UserPlus, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../components/shared/PageHeader.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { getNotifications, markAllNotificationsRead, subscribeToNotifications } from "../services/notificationService.js";

function notificationIcon(type) {
  if (type?.includes("like")) return ThumbsUp;
  if (type?.includes("comment")) return MessageCircle;
  if (type?.includes("follow")) return UserPlus;
  return Users;
}

function relativeTime(value) {
  const date = new Date(value);
  const diff = Math.max(1, Math.round((Date.now() - date.getTime()) / 60000));
  if (diff < 60) return `${diff} min`;
  const hours = Math.round(diff / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.round(hours / 24);
  return `${days} d`;
}

export default function Notifications() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const unreadCount = useMemo(() => items.filter((item) => !item.read_at).length, [items]);

  async function loadNotifications() {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      setItems(await getNotifications(user.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const channel = subscribeToNotifications(user.id, () => loadNotifications());
    return () => channel.unsubscribe();
  }, [user]);

  async function handleReadAll() {
    if (!user) return;
    await markAllNotificationsRead(user.id);
    await loadNotifications();
  }

  return (
    <main className="ce-page">
      <PageHeader
        eyebrow="Atualizacoes"
        title="Notificacoes"
        description="Acompanhe curtidas, comentarios, novos seguidores, entradas em comunidades e mensagens relevantes."
        action={
          <button className="ce-chip" onClick={handleReadAll} disabled={!unreadCount}>
            <CheckCheck size={16} /> Marcar tudo como lido
          </button>
        }
      />

      {loading ? <LoadingState label="Carregando notificacoes..." /> : null}
      {error ? <ErrorState message={error} onRetry={loadNotifications} /> : null}
      {!loading && !error && items.length === 0 ? (
        <EmptyState
          title="Nenhuma notificacao por enquanto"
          description="Quando houver interacoes no seu perfil, feed ou comunidades, elas aparecem aqui."
        />
      ) : null}

      {!loading && !error && items.length > 0 ? (
        <section className="ce-card overflow-hidden">
          {items.map((item) => {
            const Icon = notificationIcon(item.type);
            const target = item.link_url || "/home";
            return (
              <Link
                key={item.id}
                to={target}
                className={`flex gap-4 border-b border-slate-200 p-4 transition hover:bg-slate-50 last:border-b-0 ${item.read_at ? "bg-white" : "bg-blue-50/55"}`}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-card bg-white text-brand-blue shadow-sm">
                  <Icon size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold text-slate-950">{item.title}</span>
                  <span className="mt-1 block text-sm leading-5 text-slate-600">{item.body}</span>
                  <span className="mt-2 block text-xs font-bold text-slate-400">{relativeTime(item.created_at)}</span>
                </span>
                {!item.read_at ? <span className="mt-2 h-2.5 w-2.5 rounded-full bg-brand-blue" /> : null}
              </Link>
            );
          })}
        </section>
      ) : null}
    </main>
  );
}
