import { Plus, Search, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import CommunityCard from "../components/shared/CommunityCard.jsx";
import PageHeader from "../components/shared/PageHeader.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { createCommunity, getCommunities, getMyCommunities, joinCommunity, leaveCommunity } from "../services/communityService.js";

function mapCommunity(row) {
  return {
    id: row.id,
    name: row.name,
    initials: row.name?.slice(0, 2).toUpperCase() || "CE",
    category: row.category,
    description: row.description,
    members: row.members_count || 0,
    online: 0,
    accent: "text-blue-600 bg-blue-50",
    cover: row.cover_url || "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
    joined: Boolean(row.joined)
  };
}

export default function Communities() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", category: "Estudos" });

  async function loadCommunities() {
    setLoading(true);
    setError("");
    try {
      const rows = activeTab === "Minhas comunidades" ? await getMyCommunities(user?.id) : await getCommunities(user?.id);
      setItems(rows.map(mapCommunity));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const [activeTab, setActiveTab] = useState("Todas");

  useEffect(() => {
    loadCommunities();
  }, [user?.id, activeTab]);

  async function handleCreate(event) {
    event.preventDefault();
    if (!user || !form.name.trim()) return;
    await createCommunity({ ownerId: user.id, name: form.name.trim(), description: form.description.trim(), category: form.category });
    setForm({ name: "", description: "", category: "Estudos" });
    setShowCreate(false);
    await loadCommunities();
  }

  async function handleToggleJoin(community) {
    if (!user) return;
    if (community.joined) {
      await leaveCommunity({ communityId: community.id, profileId: user.id });
    } else {
      await joinCommunity({ communityId: community.id, profileId: user.id });
    }
    setItems((current) =>
      current.map((item) =>
        item.id === community.id
          ? { ...item, joined: !item.joined, members: Math.max(0, item.members + (item.joined ? -1 : 1)) }
          : item
      )
    );
  }

  const visibleItems = useMemo(
    () => items.filter((community) => `${community.name} ${community.category} ${community.description}`.toLowerCase().includes(query.toLowerCase())),
    [items, query]
  );

  return (
    <main className="ce-page">
      <PageHeader
        eyebrow="Grupos de estudo"
        title="Comunidades"
        description="Encontre salas e grupos por materia, etapa, curso tecnico, vestibular e ENEM."
        action={<button className="ce-primary-button" onClick={() => setShowCreate((value) => !value)}><Plus size={18} />Criar comunidade</button>}
      />

      {showCreate ? (
        <form onSubmit={handleCreate} className="ce-card mb-5 grid gap-3 p-4 md:grid-cols-[1.2fr_1fr_160px_auto]">
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="h-11 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue" placeholder="Nome da comunidade" />
          <input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="h-11 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue" placeholder="Descricao curta" />
          <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="h-11 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue" placeholder="Categoria" />
          <button className="ce-primary-button">Salvar</button>
        </form>
      ) : null}

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {["Todas", "Minhas comunidades"].map((tab) => (
          <button key={tab} type="button" onClick={() => setActiveTab(tab)} className={`ce-chip ${activeTab === tab ? "ce-chip-active" : ""}`}>{tab}</button>
        ))}
      </div>

      <label className="mb-5 flex h-12 items-center gap-3 rounded-card border border-slate-200 bg-white px-4 shadow-soft">
        <Search size={18} className="text-slate-500" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} className="w-full bg-transparent text-sm outline-none" placeholder="Buscar comunidade por tema, prova ou materia" />
      </label>

      {loading ? <LoadingState label="Carregando comunidades..." /> : null}
      {error ? <ErrorState message={error} onRetry={loadCommunities} /> : null}
      {!loading && !error && visibleItems.length === 0 ? (
        <EmptyState title={activeTab === "Minhas comunidades" ? "Você ainda não entrou em comunidades" : "Nenhuma comunidade encontrada"} description={activeTab === "Minhas comunidades" ? "Entre em uma comunidade para ela ficar fixa aqui." : "Tente outro termo ou crie a primeira comunidade com esse foco."} />
      ) : null}

      {!loading && !error && visibleItems.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2">
          {visibleItems.map((community) => <CommunityCard key={community.id} community={community} wide onToggleJoin={handleToggleJoin} />)}
        </section>
      ) : null}

      <section className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          ["Minhas comunidades", `${items.filter((item) => item.joined).length} grupos ativos`],
          ["Arquivos compartilhados", "Bibliotecas organizadas por comunidade"],
          ["Chats ao vivo", "Conversas em tempo real para estudo conjunto"]
        ].map(([title, text]) => (
          <div key={title} className="ce-card p-4">
            <Users size={18} className="text-brand-blue" />
            <strong className="mt-2 block text-sm">{title}</strong>
            <span className="mt-1 block text-xs text-slate-500">{text}</span>
          </div>
        ))}
      </section>
    </main>
  );
}
