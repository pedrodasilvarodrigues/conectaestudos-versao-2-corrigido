import { Compass, FileText, ImagePlus, MessageCircle, Sparkles, TrendingUp, Trophy, Users, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import PostCard from "../components/shared/PostCard.jsx";
import PostComposer from "../components/shared/PostComposer.jsx";
import StudentCard from "../components/shared/StudentCard.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { deletePost, getFeed, saveMaterial, sharePost, sharePostToCommunity, togglePostLike } from "../services/feedService.js";

function mapFeedRow(row) {
  return {
    id: row.post_id,
    author: {
      id: row.author_id,
      name: row.author_name,
      grade: row.author_grade || "Estudante",
      school: row.author_school || "Escola nao informada",
      goal: row.author_stage || "Estudos",
      avatar: row.author_photo || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
    },
    kind: row.material_type || row.post_type,
    subject: row.material_subject || "Geral",
    text: row.description || row.material_description || "Material compartilhado no ConectaEstudos.",
    material: {
      id: row.material_id,
      title: row.material_title || "Publicacao",
      description: row.material_description || row.description,
      fileInfo: row.material_type || "material",
      fileName: row.material_file_url ? row.material_file_url.split("/").pop() : "material-compartilhado.pdf",
      fileUrl: row.material_file_url,
      externalUrl: row.material_external_url,
      fileSize: "Arquivo",
      theme: "from-blue-600 to-emerald-600"
    },
    mediaUrl: row.media_url,
    mediaType: row.media_type,
    likes: row.likes_count || 0,
    comments: row.comments_count || 0,
    saves: row.saves_count || 0,
    shares: row.shares_count || 0,
    likedByMe: Boolean(row.liked_by_me || row.user_liked),
    savedByMe: Boolean(row.saved_by_me || row.user_saved),
    time: "agora"
  };
}

export default function Home() {
  const { user, profile } = useAuth();
  const [remotePosts, setRemotePosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Para voce");
  const feedPosts = useMemo(() => {
    if (activeFilter === "Materiais") return remotePosts.filter((post) => post.kind);
    if (activeFilter === "Duvidas") return remotePosts.filter((post) => /duvida|pergunta/i.test(post.text || ""));
    if (activeFilter === "Minha escola") return remotePosts.filter((post) => post.author.school === profile?.school_name);
    if (activeFilter === "ENEM") return remotePosts.filter((post) => /enem/i.test(`${post.subject} ${post.text}`));
    return remotePosts;
  }, [remotePosts, activeFilter, profile]);

  useEffect(() => {
    loadFeed();
  }, []);

  async function loadFeed() {
    setLoading(true);
    setError("");
    try {
      const rows = await getFeed();
      setRemotePosts(rows.map(mapFeedRow));
    } catch (err) {
      setError(err.message);
      setRemotePosts([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateMaterial() {
    setComposerOpen(true);
  }

  async function handleLike(post) {
    if (!user) return;
    await togglePostLike({ userId: user.id, postId: post.id, authorId: post.author?.id });
    await loadFeed();
  }

  async function handleSave(post) {
    if (!user || !post.material?.id) return;
    await saveMaterial({ userId: user.id, materialId: post.material.id });
    await loadFeed();
  }

  async function handleShare(post, message = "Compartilhado pelo feed", target = "link") {
    if (!user) return;
    if (target?.startsWith?.("community:")) {
      const communityId = target.split(":")[1];
      await sharePostToCommunity({ userId: user.id, postId: post.id, materialId: post.material?.id, message, communityId });
    } else {
      const targetUrl = target === "link" ? `${window.location.origin}/home?post=${post.id}` : target;
      await sharePost({ userId: user.id, postId: post.id, materialId: post.material?.id, message, targetUrl });
    }
    await loadFeed();
  }

  async function handleDelete(post) {
    if (!user || !post?.id) return;
    await deletePost({ userId: user.id, postId: post.id });
    await loadFeed();
  }

  return (
    <main className="ce-page grid gap-6 xl:grid-cols-[240px_minmax(0,1fr)_280px]">
      <div className="hidden lg:block">
        <StudentCard />
      </div>

      <section className="min-w-0">
        <div className="mb-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">Feed principal</p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-950">Materiais compartilhados por estudantes</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Descubra resumos, arquivos, listas e repertorios publicados por colegas da sua etapa, escola e comunidades.
          </p>
        </div>

        <div className="ce-card mb-4 p-4">
          <div className="flex items-center gap-3">
            <img src={profile?.avatar_url || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"} alt={profile?.full_name || "Seu perfil"} className="h-12 w-12 rounded-full object-cover" />
            <button onClick={handleCreateMaterial} className="flex min-h-11 flex-1 items-center rounded-card border border-slate-200 bg-brand-page px-4 text-left text-sm text-slate-500">
              Compartilhe um resumo, duvida, simulado ou repertorio...
            </button>
            <button className="ce-icon-button" title="Adicionar imagem" onClick={handleCreateMaterial}><ImagePlus size={20} /></button>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {[
              ["Para voce", Sparkles],
              ["Materiais", FileText],
              ["Duvidas", MessageCircle],
              ["Minha escola", Users],
              ["Em alta", TrendingUp],
              ["ENEM", Zap]
            ].map(([label, Icon]) => (
              <button key={label} className={`ce-chip ${activeFilter === label ? "ce-chip-active" : ""}`} onClick={() => setActiveFilter(label)}>
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {loading ? <LoadingState label="Carregando feed..." /> : null}
          {error ? <ErrorState message={error} onRetry={loadFeed} /> : null}
          {!loading && !error && feedPosts.length === 0 ? <EmptyState title="Ainda nao ha publicacoes" description="Compartilhe o primeiro material da comunidade." action={<button className="ce-primary-button" onClick={handleCreateMaterial}>Publicar material</button>} /> : null}
          {feedPosts.map((post) => (
            <PostCard key={post.id} post={post} onLike={handleLike} onSave={handleSave} onShare={handleShare} onDelete={handleDelete} />
          ))}
        </div>
      </section>

      <aside className="hidden xl:block space-y-4">
        <section className="ce-card p-4">
          <p className="text-xs font-black uppercase tracking-wider text-brand-blue">Explorar</p>
          <h2 className="mt-1 text-lg font-black text-slate-950">🔥 Em alta</h2>
          <div className="mt-4 space-y-3">
            {["ENEM", "Matemática", "Física", "Redação", "Programação"].map((item, index) => (
              <button key={item} className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-3 py-3 text-left transition hover:bg-blue-50">
                <span className="font-extrabold text-slate-800">#{item}</span>
                <span className="text-xs font-bold text-slate-400">{index + 1}</span>
              </button>
            ))}
          </div>
        </section>
        <section className="ce-card p-4">
          <p className="text-xs font-black uppercase tracking-wider text-brand-blue">Gamificação</p>
          <h2 className="mt-1 text-lg font-black text-slate-950">Seu progresso</h2>
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-blue-50 to-emerald-50 p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-brand-blue shadow-sm"><Trophy size={20} /></span>
              <div>
                <strong className="block text-slate-950">Nível 3</strong>
                <span className="text-xs font-bold text-slate-500">Explorador de materiais</span>
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
              <div className="h-full w-2/3 rounded-full bg-brand-blue" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-lg"><span title="Mentor">📚</span><span title="ENEM">🎯</span><span title="Matemática">🧠</span></div>
          </div>
        </section>
      </aside>

      {composerOpen ? <PostComposer user={user} onClose={() => setComposerOpen(false)} onCreated={loadFeed} /> : null}
    </main>
  );
}
