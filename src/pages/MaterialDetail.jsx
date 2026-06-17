import { Bookmark, Download, Heart, Link as LinkIcon, MessageCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import MaterialCard from "../components/shared/MaterialCard.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { addComment, getComments, getMaterialDetail, getMaterialFeed, saveMaterial, togglePostLike } from "../services/feedService.js";

function relativeTime(value) {
  const date = new Date(value);
  const diff = Math.max(1, Math.round((Date.now() - date.getTime()) / 60000));
  if (diff < 60) return `${diff} min`;
  const hours = Math.round(diff / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.round(hours / 24);
  return `${days} d`;
}

function mapRow(row) {
  if (!row) return null;
  return {
    id: row.post_id,
    title: row.material_title || "Material",
    description: row.material_description || row.description || "",
    kind: row.material_type || row.post_type,
    subject: row.material_subject || "Geral",
    fileUrl: row.material_file_url,
    externalUrl: row.material_external_url,
    previewUrl: row.material_preview_url,
    publishedAt: row.published_at,
    author: {
      id: row.author_id,
      name: row.author_name,
      grade: row.author_grade,
      avatar: row.author_photo
    },
    likes: row.likes_count || 0,
    comments: row.comments_count || 0,
    saves: row.saves_count || 0,
    material: {
      id: row.material_id,
      title: row.material_title || "Material",
      description: row.material_description || row.description || "",
      fileInfo: row.material_type || "material",
      theme: "from-blue-600 to-emerald-600"
    }
  };
}

export default function MaterialDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [related, setRelated] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [detail, feed] = await Promise.all([getMaterialDetail(id), getMaterialFeed()]);
      const mapped = mapRow(detail);
      setItem(mapped);
      setRelated(feed.filter((row) => row.material_id !== id).slice(0, 3).map(mapRow));
      if (detail?.post_id) {
        setComments(await getComments(detail.post_id));
      } else {
        setComments([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  const downloadUrl = useMemo(() => item?.fileUrl || item?.externalUrl || item?.previewUrl || null, [item]);

  async function handleComment(event) {
    event.preventDefault();
    if (!user || !item || !commentText.trim()) return;
    await addComment({ userId: user.id, postId: item.id, materialId: id, body: commentText.trim() });
    setCommentText("");
    await load();
  }

  async function handleLike() {
    if (!user || !item?.id) return;
    await togglePostLike({ userId: user.id, postId: item.id });
    await load();
  }

  async function handleSave() {
    if (!user) return;
    await saveMaterial({ userId: user.id, materialId: id });
    await load();
  }

  return (
    <main className="ce-page grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      {loading ? <LoadingState label="Carregando material..." /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {!loading && !error && !item ? <EmptyState title="Material nao encontrado" description="O arquivo pode ter sido removido ou ainda nao estar publico." /> : null}

      {!loading && !error && item ? (
        <>
          <section className="ce-card overflow-hidden">
            <div className={`min-h-[260px] bg-gradient-to-br ${item.material.theme} p-6 text-white sm:min-h-[320px] sm:p-8`}>
              <span className="rounded-card bg-white/20 px-3 py-2 text-sm font-extrabold">{item.kind}</span>
              <h1 className="mt-12 max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl">{item.title}</h1>
              <p className="mt-4 max-w-2xl text-white/85">{item.description}</p>
            </div>
            <div className="space-y-6 p-5">
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                <Link to={`/perfil/${item.author.id}`} className="font-extrabold text-slate-900">{item.author.name}</Link>
                <span>{item.author.grade || "Estudante"}</span>
                <span>{relativeTime(item.publishedAt)}</span>
              </div>

              <div className="rounded-card border border-slate-200 bg-brand-page p-4">
                <h2 className="font-extrabold">Arquivo e visualizacao</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Este material foi publicado pela comunidade e pode ser aberto no arquivo original ou baixado, quando disponivel.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {downloadUrl ? (
                    <a href={downloadUrl} target="_blank" rel="noreferrer" className="ce-primary-button">
                      <Download size={17} /> Abrir arquivo
                    </a>
                  ) : (
                    <span className="ce-chip">Arquivo indisponivel</span>
                  )}
                  {item.externalUrl ? (
                    <a href={item.externalUrl} target="_blank" rel="noreferrer" className="ce-chip">
                      <LinkIcon size={16} /> Link externo
                    </a>
                  ) : null}
                </div>
              </div>

              <section>
                <h2 className="font-extrabold">Comentarios</h2>
                <form onSubmit={handleComment} className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    className="h-11 flex-1 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue"
                    placeholder="Escreva uma observacao sobre o material..."
                  />
                  <button className="ce-primary-button">Comentar</button>
                </form>
                <div className="mt-3 space-y-3">
                  {comments.length === 0 ? <p className="text-sm font-bold text-slate-500">Ainda nao ha comentarios neste material.</p> : null}
                  {comments.map((comment) => (
                    <article key={comment.id} className="rounded-card border border-slate-200 p-3">
                      <strong className="block text-sm">{comment.profiles?.full_name || "Estudante"}</strong>
                      <p className="mt-1 text-sm leading-6 text-slate-700">{comment.body}</p>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </section>

          <aside className="space-y-4">
            <section className="ce-card p-4">
              <h2 className="text-lg font-extrabold">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">Por {item.author.name} • {item.author.grade || "Estudante"}</p>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                <button className="ce-primary-button" onClick={handleSave}><Bookmark size={17} />Salvar</button>
                <button className="ce-chip" onClick={handleLike}><Heart size={17} />Curtir ({item.likes})</button>
                <Link to={`/perfil/${item.author.id}`} className="ce-chip"><MessageCircle size={17} />Ver perfil</Link>
                {downloadUrl ? (
                  <a href={downloadUrl} target="_blank" rel="noreferrer" className="ce-chip">
                    <Download size={17} /> Baixar
                  </a>
                ) : null}
              </div>
            </section>

            <section className="ce-card p-4">
              <h2 className="mb-3 text-sm font-extrabold">Relacionados</h2>
              <div className="space-y-3">
                {related.length === 0 ? <p className="text-sm text-slate-500">Sem materiais relacionados por enquanto.</p> : null}
                {related.map((entry) => (
                  <MaterialCard key={entry.material.id} material={entry.material} subject={entry.subject} kind={entry.kind} compact />
                ))}
              </div>
            </section>
          </aside>
        </>
      ) : null}
    </main>
  );
}
