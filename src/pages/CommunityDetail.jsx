import { FileText, Info, Pin, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import CommunityActions from "../components/shared/CommunityActions.jsx";
import CommunityChat from "../components/shared/CommunityChat.jsx";
import CommunityFiles from "../components/shared/CommunityFiles.jsx";
import PostCard from "../components/shared/PostCard.jsx";
import PostComposer from "../components/shared/PostComposer.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { subscribeToCommunityMessages } from "../services/chatService.js";
import {
  getCommunityById,
  getCommunityFeed,
  getCommunityMaterials,
  getCommunityMembers,
  getCommunityMessages,
  joinCommunity,
  leaveCommunity,
  isCommunityMember,
  sendCommunityMessage
} from "../services/communityService.js";

function relativeTime(value) {
  const date = new Date(value);
  const diff = Math.max(1, Math.round((Date.now() - date.getTime()) / 60000));
  if (diff < 60) return `${diff} min`;
  const hours = Math.round(diff / 60);
  if (hours < 24) return `${hours} h`;
  return `${Math.round(hours / 24)} d`;
}

function mapFeedRow(row) {
  return {
    id: row.post_id,
    author: {
      id: row.author_id,
      name: row.author_name,
      grade: row.author_grade || "Estudante",
      school: row.author_school || "Comunidade",
      goal: row.author_stage || "Estudos",
      avatar: row.author_photo || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
    },
    kind: row.material_type || row.post_type,
    subject: row.material_subject || "Geral",
    text: row.description || row.material_description || "",
    material: {
      id: row.material_id,
      title: row.material_title || "Publicacao",
      description: row.material_description || row.description,
      fileInfo: row.material_type || "material",
      fileName: row.material_file_url ? row.material_file_url.split("/").pop() : "arquivo",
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
    time: relativeTime(row.published_at)
  };
}

export default function CommunityDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [files, setFiles] = useState([]);
  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [joined, setJoined] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCommunity() {
    setLoading(true);
    setError("");
    try {
      const [overview, feedRows, materialRows, memberRows, messageRows] = await Promise.all([
        getCommunityById(id),
        getCommunityFeed(id),
        getCommunityMaterials(id),
        getCommunityMembers(id),
        getCommunityMessages(id)
      ]);
      setCommunity(overview);
      setPosts(feedRows.map(mapFeedRow));
      setFiles(materialRows);
      setMembers(memberRows);
      setMessages(
        messageRows.map((message) => ({
          id: message.id,
          body: message.body,
          authorName: message.profiles?.full_name || message.profiles?.username || "Estudante",
          timeLabel: relativeTime(message.created_at)
        }))
      );
      if (user) {
        setJoined(await isCommunityMember({ communityId: id, profileId: user.id }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCommunity();
  }, [id, user]);

  useEffect(() => {
    const channel = subscribeToCommunityMessages(id, () => loadCommunity());
    return () => channel.unsubscribe();
  }, [id]);

  async function handleToggleJoin() {
    if (!user) return;
    if (joined) {
      await leaveCommunity({ communityId: id, profileId: user.id });
      setJoined(false);
    } else {
      await joinCommunity({ communityId: id, profileId: user.id });
      setJoined(true);
    }
    await loadCommunity();
  }

  async function handleSendMessage(event) {
    event.preventDefault();
    if (!user || !messageText.trim()) return;
    await sendCommunityMessage({ communityId: id, senderId: user.id, body: messageText.trim() });
    setMessageText("");
    await loadCommunity();
  }

  const memberSummary = useMemo(() => members.slice(0, 6), [members]);

  return (
    <main className="ce-page">
      {loading ? <LoadingState label="Carregando comunidade..." /> : null}
      {error ? <ErrorState message={error} onRetry={loadCommunity} /> : null}
      {!loading && !error && !community ? <EmptyState title="Comunidade nao encontrada" description="Esta comunidade pode ter sido removida ou estar privada." /> : null}

      {!loading && !error && community ? (
        <>
          <section className="ce-card overflow-hidden">
            <div
              className="h-56 bg-cover bg-center"
              style={{ backgroundImage: `linear-gradient(135deg, rgba(37,99,235,.9), rgba(15,23,42,.42)), url(${community.cover_url || "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80"})` }}
            />
            <div className="p-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div className="flex items-center gap-4">
                  <span className="grid h-16 w-16 place-items-center rounded-card bg-blue-50 text-lg font-extrabold text-blue-600">
                    {(community.name || "CE").slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">{community.category}</p>
                    <h1 className="text-3xl font-extrabold text-slate-950">{community.name}</h1>
                    <p className="mt-1 text-sm text-slate-500">{community.members_count || 0} membros • {community.posts_count || 0} publicacoes</p>
                  </div>
                </div>
                <CommunityActions
                  joined={joined}
                  onToggleJoin={handleToggleJoin}
                  onShareMaterial={() => setComposerOpen(true)}
                  onCreatePost={() => setComposerOpen(true)}
                />
              </div>
              <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-700">{community.description}</p>
            </div>
          </section>

          <div className="mt-5 grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)_340px]">
            <aside className="space-y-4">
              <section className="ce-card p-4">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold"><Info size={16} className="text-brand-blue" /> Sobre</h2>
                <p className="text-sm leading-6 text-slate-600">
                  Espaco para materiais, duvidas, planejamento coletivo e conversas focadas na rotina de estudos.
                </p>
              </section>

              <section className="ce-card p-4">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold"><Users size={16} className="text-brand-blue" /> Membros ativos</h2>
                <div className="space-y-2">
                  {memberSummary.length === 0 ? <p className="text-sm text-slate-500">Nenhum membro listado ainda.</p> : null}
                  {memberSummary.map((member) => (
                    <div key={member.profile_id} className="flex items-center gap-3 rounded-card bg-slate-50 p-2">
                      <img src={member.profiles?.avatar_url || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80"} alt={member.profiles?.full_name || "Estudante"} className="h-10 w-10 rounded-full object-cover" />
                      <div className="min-w-0">
                        <strong className="block truncate text-sm">{member.profiles?.full_name || "Estudante"}</strong>
                        <span className="block truncate text-xs text-slate-500">{member.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </aside>

            <section className="space-y-4">
              <div className="ce-card p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-950">
                  <FileText size={18} className="text-brand-blue" />
                  Feed proprio da comunidade
                </div>
                <button onClick={() => setComposerOpen(true)} className="flex w-full rounded-card border border-slate-200 bg-brand-page px-4 py-3 text-left text-sm text-slate-500">
                  Compartilhe um material, duvida ou aviso em {community.name}
                </button>
              </div>

              {posts.length === 0 ? <EmptyState title="Sem publicacoes ainda" description="Publique o primeiro material ou recado desta comunidade." /> : null}
              {posts.map((post) => <PostCard key={`${community.id}-${post.id}`} post={post} />)}
            </section>

            <aside className="space-y-4">
              <CommunityChat
                communityName={community.name}
                onlineCount={Math.max(1, memberSummary.length)}
                messages={messages}
                value={messageText}
                onChange={setMessageText}
                onSubmit={handleSendMessage}
              />
              <CommunityFiles files={files} onUpload={() => setComposerOpen(true)} />
              <section className="ce-card p-4">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold"><Pin size={16} className="text-brand-blue" /> Fixados</h2>
                <div className="space-y-2 text-sm font-bold text-slate-700">
                  <p className="rounded-card bg-blue-50 p-3 text-brand-blue">Biblioteca e conversas aparecem atualizadas em tempo real.</p>
                  <p className="rounded-card bg-slate-50 p-3">Use o feed para compartilhar materiais com contexto e tags claras.</p>
                </div>
              </section>
            </aside>
          </div>

          {composerOpen ? <PostComposer user={user} communityId={id} onClose={() => setComposerOpen(false)} onCreated={loadCommunity} /> : null}
        </>
      ) : null}
    </main>
  );
}
