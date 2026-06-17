import {
  Bookmark,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Heart,
  Maximize2,
  MessageCircle,
  MoreHorizontal,
  School,
  Send,
  Share2,
  Trash2,
  X
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import SweetAlert from "./SweetAlert.jsx";
import { Link } from "react-router-dom";
import { compactNumber } from "../../utils/format.js";
import MaterialCard from "./MaterialCard.jsx";
import { addComment, getComments, getShareCommunities } from "../../services/feedService.js";
import { useAuth } from "../../contexts/AuthContext.jsx";

function ActionButton({ icon: Icon, value, label, onClick, active = false }) {
  return (
    <button onClick={onClick} title={label} aria-label={label} className={`inline-flex h-11 min-w-14 items-center justify-center gap-1.5 rounded-card px-3 text-sm font-extrabold transition hover:bg-blue-50 hover:text-brand-blue ${active ? "bg-blue-50 text-brand-blue" : "text-slate-600"}`}>
      <Icon size={20} className={active ? "fill-current" : ""} />
      <span className="text-xs leading-none">{compactNumber(value || 0)} {label}</span>
    </button>
  );
}

function ShareModal({ post, userId, onClose, onShare }) {
  const [message, setMessage] = useState(`Olha essa publicação no ConectaEstudos: ${post.material?.title || "publicação"}`);
  const [communities, setCommunities] = useState([]);
  const [selectedCommunity, setSelectedCommunity] = useState("");
  const [loadingCommunities, setLoadingCommunities] = useState(false);
    const url = `${window.location.origin}/home?post=${post.id}`;

  useEffect(() => {
    if (!userId) return;
    setLoadingCommunities(true);
    getShareCommunities(userId)
      .then((items) => {
        setCommunities(items);
        setSelectedCommunity(items[0]?.id || "");
      })
      .catch(() => setCommunities([]))
      .finally(() => setLoadingCommunities(false));
  }, [userId]);

  async function copyLink() {
    await navigator.clipboard?.writeText(url);
    setMessage("Link copiado para a área de transferência.");
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/25 p-4 backdrop-blur-sm">
      <section className="ce-card w-full max-w-lg p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-brand-blue">Compartilhar</p>
            <h3 className="mt-1 text-xl font-black text-slate-950">Enviar publicação</h3>
            <p className="mt-1 text-sm text-slate-500">Copie o link ou compartilhe com uma comunidade da qual você faz parte.</p>
          </div>
          <button className="ce-icon-button" onClick={onClose}><X size={18} /></button>
        </div>

        <textarea value={message} onChange={(event) => setMessage(event.target.value)} className="ce-input mt-4 min-h-24 w-full p-3" />

        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <label className="text-xs font-black uppercase tracking-wider text-slate-500">Compartilhar em comunidade</label>
          {loadingCommunities ? (
            <p className="mt-2 text-sm font-bold text-slate-500">Carregando suas comunidades...</p>
          ) : communities.length > 0 ? (
            <select value={selectedCommunity} onChange={(event) => setSelectedCommunity(event.target.value)} className="ce-input mt-2 h-11 w-full px-3">
              {communities.map((community) => <option key={community.id} value={community.id}>{community.name}</option>)}
            </select>
          ) : (
            <p className="mt-2 text-sm font-bold text-slate-500">Você ainda não participa de comunidades.</p>
          )}
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <button className="ce-secondary-button" onClick={copyLink} type="button">Copiar link</button>
          <button className="ce-secondary-button" onClick={() => onShare?.(post, message, "private")} type="button">Mensagem</button>
          <button className="ce-primary-button" disabled={!selectedCommunity} onClick={() => onShare?.(post, message, `community:${selectedCommunity}`)} type="button"><Send size={16} /> Comunidade</button>
        </div>
      </section>
    </div>
  );
}

function CommentsBlock({ post, comments, onReply }) {
  const roots = useMemo(() => comments.filter((item) => !item.parent_comment_id), [comments]);
  const repliesByParent = useMemo(() => comments.reduce((acc, item) => {
    if (item.parent_comment_id) acc[item.parent_comment_id] = [...(acc[item.parent_comment_id] || []), item];
    return acc;
  }, {}), [comments]);

  return roots.map((comment) => (
    <div key={comment.id} className="rounded-2xl bg-white p-3 text-sm shadow-sm ring-1 ring-slate-200/80">
      <strong>{comment.profiles?.full_name || "Estudante"}</strong>
      <p className="mt-1 text-slate-700">{comment.body}</p>
      <button onClick={() => onReply(comment)} className="mt-2 text-xs font-black text-brand-blue">Responder</button>
      {(repliesByParent[comment.id] || []).map((reply) => (
        <div key={reply.id} className="mt-3 ml-5 rounded-2xl bg-slate-50 p-3">
          <strong>{reply.profiles?.full_name || "Estudante"}</strong>
          <p className="mt-1 text-slate-700">{reply.body}</p>
        </div>
      ))}
    </div>
  ));
}

export default function PostCard({ post, onLike, onSave, onShare, onDelete }) {
  const { user } = useAuth();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const canDelete = Boolean(user?.id && post?.author?.id === user.id);

  useEffect(() => {
    if (!commentsOpen || !post.id) return;
    getComments(post.id).then(setComments).catch(() => setComments([]));
  }, [commentsOpen, post.id]);

  async function submitComment(event) {
    event.preventDefault();
    if (!user || !commentText.trim()) return;
    await addComment({ userId: user.id, postId: post.id, body: commentText.trim(), parentCommentId: replyTo?.id || null, authorId: post.author?.id });
    setCommentText("");
    setReplyTo(null);
    setComments(await getComments(post.id));
  }

  async function handleDeleteClick() {
    if (!canDelete || deleting) return;
    setShowDeleteAlert(true);
  }

  return (
    <>
      <SweetAlert open={showDeleteAlert} title="Excluir publicação?" text="Essa ação não pode ser desfeita." onCancel={() => setShowDeleteAlert(false)} onConfirm={async () => { setShowDeleteAlert(false); setDeleting(true); try { await onDelete?.(post); } finally { setDeleting(false); } }} />
      <article className="ce-card overflow-hidden">
      <div className="flex items-start justify-between gap-4 p-5 pb-3">
        <Link to={`/perfil/${post.author.id}`} className="flex min-w-0 items-start gap-3">
          <img src={post.author.avatar} alt={`Foto de ${post.author.name}`} className="h-[52px] w-[52px] rounded-full object-cover ring-2 ring-white" />
          <span className="min-w-0">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-sm font-extrabold text-slate-950">{post.author.name}</span>
              <CheckCircle2 size={15} className="shrink-0 text-brand-blue" />
            </span>
            <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1"><GraduationCap size={13} />{post.author.grade}</span>
              <span className="inline-flex items-center gap-1"><School size={13} />{post.author.school}</span>
            </span>
            <span className="mt-1 block text-xs text-slate-400">{post.author.goal} • {post.time}</span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1">
          {canDelete ? <button type="button" className="ce-icon-button h-9 w-9 text-red-500 hover:bg-red-50 hover:text-red-700" title="Excluir publicação" onClick={handleDeleteClick} disabled={deleting}><Trash2 size={18} /></button> : null}
          <button className="ce-icon-button h-9 w-9" title="Mais opções"><MoreHorizontal size={20} /></button>
        </div>
      </div>

      <div className="px-5 pb-5">
        {post.material?.title ? <h3 className="mb-2 text-lg font-black text-slate-950">{post.material.title}</h3> : null}
        {post.text ? <p className="mb-4 text-[15px] leading-7 text-slate-700">{post.text}</p> : null}

        {post.mediaUrl && post.mediaType === "image" ? (
          <div className="group relative mb-3 overflow-hidden rounded-2xl bg-slate-100">
            <img src={post.mediaUrl} alt={post.material?.title || "Mídia da publicação"} className="max-h-[640px] w-full object-cover" />
            <button className="absolute right-3 top-3 hidden h-10 w-10 place-items-center rounded-full bg-white/90 text-slate-800 shadow-sm group-hover:grid" onClick={() => setZoomOpen(true)}><Maximize2 size={18} /></button>
          </div>
        ) : null}

        {post.mediaUrl && post.mediaType === "video" ? <video src={post.mediaUrl} controls className="mb-3 max-h-[620px] w-full rounded-2xl bg-slate-950" /> : null}

        {post.material?.fileUrl || post.material?.externalUrl ? (
          <div className="mb-3 rounded-2xl border border-slate-200 bg-white p-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-card bg-blue-50 text-brand-blue"><FileText size={20} /></span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-extrabold text-slate-900">{post.material.fileName || post.material.title || "Arquivo publicado"}</span>
                  <span className="mt-1 block truncate text-xs text-slate-500">{post.material.fileInfo || "Arquivo de estudo"}</span>
                </span>
              </div>
              <div className="flex shrink-0 gap-2">
                <a href={post.material.fileUrl || post.material.externalUrl} target="_blank" rel="noreferrer" className="ce-secondary-button h-10 px-3 text-xs"><ExternalLink size={15} />Abrir</a>
                {post.material.fileUrl ? <a href={post.material.fileUrl} download className="ce-primary-button h-10 px-3 text-xs"><Download size={15} />Baixar</a> : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-around gap-1 border-t border-slate-200 px-2 py-2">
        <ActionButton icon={Heart} value={post.likes} label="curtidas" active={post.likedByMe} onClick={() => onLike?.(post)} />
        <ActionButton icon={MessageCircle} value={post.comments} label="comentarios" onClick={() => setCommentsOpen((open) => !open)} />
        <ActionButton icon={Bookmark} value={post.saves} label="salvos" active={post.savedByMe} onClick={() => onSave?.(post)} />
        <ActionButton icon={Share2} value={post.shares} label="compartilhar" onClick={() => setShareOpen(true)} />
      </div>

      {commentsOpen ? (
        <section className="border-t border-slate-200 bg-slate-50 p-5">
          <form onSubmit={submitComment} className="flex flex-col gap-2 sm:flex-row">
            <input value={commentText} onChange={(event) => setCommentText(event.target.value)} className="h-10 flex-1 rounded-card border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-blue" placeholder={replyTo ? `Responder ${replyTo.profiles?.full_name || "comentario"}...` : "Escreva um comentario..."} />
            {replyTo ? <button type="button" onClick={() => setReplyTo(null)} className="ce-secondary-button h-10 px-3">Cancelar</button> : null}
            <button className="ce-primary-button h-10 px-3">Enviar</button>
          </form>
          <div className="mt-3 space-y-2">
            {comments.length === 0 ? <p className="text-sm font-bold text-slate-500">Seja o primeiro a comentar.</p> : <CommentsBlock post={post} comments={comments} onReply={setReplyTo} />}
          </div>
        </section>
      ) : null}

      {zoomOpen ? <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/90 p-4" onClick={() => setZoomOpen(false)}><img src={post.mediaUrl} alt="Publicação ampliada" className="max-h-full max-w-full rounded-2xl object-contain" /></div> : null}
      {shareOpen ? <ShareModal post={post} userId={user?.id} onClose={() => setShareOpen(false)} onShare={async (item, message, target) => { await onShare?.(item, message, target); setShareOpen(false); }} /> : null}
    </article>
    </>
  );
}
