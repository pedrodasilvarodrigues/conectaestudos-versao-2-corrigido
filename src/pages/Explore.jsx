import { Compass, Search, Sparkles, TrendingUp, Users } from "lucide-react";
import { useEffect, useState } from "react";
import PageHeader from "../components/shared/PageHeader.jsx";
import PostCard from "../components/shared/PostCard.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { getFeed } from "../services/feedService.js";

function mapFeedRow(row) {
  return {
    id: row.post_id,
    author: { id: row.author_id, name: row.author_name, grade: row.author_grade || "Estudante", school: row.author_school || "Escola", goal: row.author_stage || "Estudos", avatar: row.author_photo || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80" },
    kind: row.material_type || row.post_type,
    subject: row.material_subject || "Geral",
    text: row.description || row.material_description || "Material compartilhado.",
    material: { id: row.material_id, title: row.material_title || "Publicação", description: row.material_description || row.description, fileInfo: row.material_type || "material", fileName: row.material_file_url ? row.material_file_url.split("/").pop() : "material.pdf", fileSize: "Arquivo", theme: "from-blue-600 to-emerald-600" },
    mediaUrl: row.media_url,
    mediaType: row.media_type,
    likes: row.likes_count || 0,
    comments: row.comments_count || 0,
    saves: row.saves_count || 0,
    shares: row.shares_count || 0,
    time: "agora"
  };
}

export default function Explore() {
  const [posts, setPosts] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getFeed().then((rows) => setPosts(rows.map(mapFeedRow))).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const filtered = posts.filter((post) => `${post.subject} ${post.text} ${post.author.name}`.toLowerCase().includes(query.toLowerCase()));
  const topics = ["Matemática", "ENEM", "Física", "Redação", "Biologia", "Programação"];

  return (
    <main className="ce-page">
      <PageHeader eyebrow="Explorar" title="Descubra conteúdos e estudantes" description="Encontre materiais em alta, perfis ativos e temas recomendados para seus estudos." />
      <section className="ce-card mb-5 p-4">
        <label className="flex h-12 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4">
          <Search size={18} className="text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="w-full bg-transparent text-sm outline-none" placeholder="Buscar publicações, matérias ou estudantes..." />
        </label>
        <div className="mt-4 flex gap-2 overflow-x-auto">
          {topics.map((topic) => <button key={topic} onClick={() => setQuery(topic)} className="ce-chip"><TrendingUp size={15} /> {topic}</button>)}
        </div>
      </section>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="space-y-4">
          {loading ? <LoadingState label="Carregando explorar..." /> : null}
          {error ? <ErrorState message={error} /> : null}
          {!loading && !error && filtered.length === 0 ? <EmptyState title="Nada encontrado" description="Tente outro termo de busca." /> : null}
          {filtered.map((post) => <PostCard key={post.id} post={post} />)}
        </section>
        <aside className="space-y-4">
          <section className="ce-card p-4">
            <h2 className="flex items-center gap-2 text-lg font-black"><Sparkles className="text-brand-blue" size={19} /> Recomendações</h2>
            <div className="mt-4 space-y-2">
              {topics.slice(0, 5).map((topic) => <button key={topic} className="flex w-full items-center gap-3 rounded-2xl bg-slate-50 p-3 text-left font-bold hover:bg-blue-50"><Compass size={16} /> #{topic}</button>)}
            </div>
          </section>
          <section className="ce-card p-4">
            <h2 className="flex items-center gap-2 text-lg font-black"><Users className="text-brand-blue" size={19} /> Comunidades sugeridas</h2>
            <p className="mt-2 text-sm text-slate-500">Entre em comunidades de matérias e vestibulares para receber recomendações melhores.</p>
          </section>
        </aside>
      </div>
    </main>
  );
}
