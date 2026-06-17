import { Award, BookOpen, CheckCircle2, Grid3X3, Heart, MessageCircle, Settings, Trophy, UserCheck, UserPlus, Users } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import PostCard from "../components/shared/PostCard.jsx";
import FileUpload from "../components/shared/FileUpload.jsx";
import { ErrorState, LoadingState, SuccessState } from "../components/shared/AsyncState.jsx";
import { currentStudent } from "../data/mockData.js";
import { useAuth } from "../contexts/AuthContext.jsx";
import { followStudent, getFollowers, getFollowing, getProfileOverview, isFollowing, unfollowStudent, updateProfile } from "../services/profileService.js";
import { getPostsByAuthor, getSavedPostsByUser } from "../services/feedService.js";
import { uploadFile } from "../services/storageService.js";
import { compactNumber } from "../utils/format.js";
import { createPrivateConversation } from "../services/chatService.js";

function StatButton({ label, value, onClick }) {
  return <button onClick={onClick} className="text-center"><strong className="block text-lg text-slate-950">{compactNumber(value || 0)}</strong><span className="text-xs font-bold text-slate-500">{label}</span></button>;
}

function PeopleModal({ title, people, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/25 p-4 backdrop-blur-sm">
      <section className="ce-card w-full max-w-md p-5">
        <div className="flex items-center justify-between"><h2 className="text-xl font-black">{title}</h2><button className="ce-secondary-button h-9" onClick={onClose}>Fechar</button></div>
        <div className="mt-4 max-h-[60vh] space-y-2 overflow-y-auto">
          {people.length === 0 ? <p className="text-sm text-slate-500">Nenhum perfil encontrado.</p> : null}
          {people.map((person) => <div key={person.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3"><img src={person.avatar_url || currentStudent.avatar} className="h-11 w-11 rounded-full object-cover" /><div><strong className="block text-sm">{person.full_name}</strong><span className="text-xs text-slate-500">@{person.username || "estudante"}</span></div></div>)}
        </div>
      </section>
    </div>
  );
}

function mapPost(row) {
  return {
    id: row.post_id,
    author: { id: row.author_id, name: row.author_name, grade: row.author_grade || "Estudante", school: row.author_school || "Escola", goal: row.author_stage || "Estudos", avatar: row.author_photo || currentStudent.avatar },
    kind: row.material_type || row.post_type,
    subject: row.material_subject || "Geral",
    text: row.description || row.material_description || "Publicação do perfil.",
    mediaUrl: row.media_url,
    mediaType: row.media_type,
    material: { id: row.material_id, title: row.material_title || "Publicação", description: row.material_description || row.description, fileInfo: row.material_type || "material", fileName: row.material_file_url ? row.material_file_url.split("/").pop() : "material.pdf", fileSize: "Arquivo", theme: "from-blue-600 to-emerald-600" },
    likes: row.likes_count || 0,
    comments: row.comments_count || 0,
    saves: row.saves_count || 0,
    shares: row.shares_count || 0,
    time: "agora"
  };
}

export default function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile: authProfile, refreshProfile } = useAuth();
  const ownProfile = id === user?.id || id === "me" || id === currentStudent.id || id === "ana-beatriz";
  const realProfileId = ownProfile ? user?.id : id;
  const [profileData, setProfileData] = useState(null);
  const [profilePosts, setProfilePosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("posts");
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [followingState, setFollowingState] = useState(false);
  const [peopleModal, setPeopleModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const display = profileData || (ownProfile && authProfile ? authProfile : null);
  const mappedPosts = useMemo(() => profilePosts.map(mapPost), [profilePosts]);
  const mappedSavedPosts = useMemo(() => savedPosts.map(mapPost), [savedPosts]);
  const level = Math.max(1, Math.min(9, Math.floor((mappedPosts.length + (display?.streak_days || 0)) / 3) + 1));

  useEffect(() => {
    async function loadProfile() {
      if (!realProfileId) return;
      setLoading(true);
      setError("");
      try {
        const [overview, rows, followerRows, followingRows, savedRows] = await Promise.all([getProfileOverview(realProfileId), getPostsByAuthor(realProfileId), getFollowers(realProfileId), getFollowing(realProfileId), ownProfile && user?.id ? getSavedPostsByUser(user.id) : Promise.resolve([])]);
        setProfileData(overview);
        setProfilePosts(rows);
        setSavedPosts(savedRows);
        setFollowers(followerRows);
        setFollowing(followingRows);
        if (user?.id && !ownProfile) setFollowingState(await isFollowing({ followerId: user.id, followedId: realProfileId }));
      } catch (err) { setError(err.message); } finally { setLoading(false); }
    }
    loadProfile();
  }, [realProfileId, user?.id]);

  async function handleFollow() {
    if (!user) return;
    if (ownProfile) return navigate("/configuracoes");
    if (followingState) { await unfollowStudent({ followerId: user.id, followedId: realProfileId }); setFollowingState(false); setSuccess("Você deixou de seguir este estudante."); }
    else { await followStudent({ followerId: user.id, followedId: realProfileId }); setFollowingState(true); setSuccess("Você começou a seguir este estudante."); }
    setFollowers(await getFollowers(realProfileId));
  }

  async function handleMessage() {
    if (!user || ownProfile || !realProfileId) return;
    const conversation = await createPrivateConversation({ currentUserId: user.id, participantId: realProfileId });
    navigate("/mensagens", { state: { conversationId: conversation.id } });
  }

  async function handleAvatarUpload() {
    if (!user || !avatarFile) return;
    const avatarUrl = await uploadFile({ bucket: "avatars", path: `${user.id}/avatar-${Date.now()}-${avatarFile.name}`, file: avatarFile });
    await updateProfile(user.id, { avatar_url: avatarUrl });
    await refreshProfile();
    setSuccess("Foto de perfil atualizada.");
  }

  if (loading) return <main className="ce-page"><LoadingState label="Carregando perfil..." /></main>;
  if (error) return <main className="ce-page"><ErrorState message={error} /></main>;

  return (
    <main className="ce-page max-w-5xl">
      <section className="ce-card overflow-hidden">
        <div className="h-52 bg-cover bg-center" style={{ backgroundImage: `linear-gradient(120deg, rgba(37,99,235,.42), rgba(14,165,233,.18)), url(${display?.cover_url || currentStudent.cover})` }} />
        <div className="p-5 pt-0">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <img src={display?.avatar_url || currentStudent.avatar} alt={`Foto de ${display?.full_name || currentStudent.name}`} className="-mt-16 h-32 w-32 rounded-full border-4 border-white object-cover shadow-soft" />
              <div className="pb-2">
                <div className="flex flex-wrap items-center gap-2"><h1 className="text-3xl font-black text-slate-950">{display?.full_name || currentStudent.name}</h1><CheckCircle2 size={20} className="text-brand-blue" /></div>
                <p className="mt-1 text-sm font-semibold text-slate-500">@{display?.username || "estudante"} • {display?.location || currentStudent.location}</p>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-700">{display?.bio || currentStudent.bio}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="ce-primary-button" onClick={handleFollow}>{ownProfile ? <Settings size={18} /> : followingState ? <UserCheck size={18} /> : <UserPlus size={18} />}{ownProfile ? "Editar perfil" : followingState ? "Seguindo" : "Seguir"}</button>
              {!ownProfile ? <button className="ce-secondary-button" onClick={handleMessage}><MessageCircle size={16} /> Mensagem</button> : null}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:max-w-md">
            <StatButton label="Posts" value={mappedPosts.length} />
            <StatButton label="Seguidores" value={followers.length || display?.followers_count} onClick={() => setPeopleModal("followers")} />
            <StatButton label="Seguindo" value={following.length || display?.following_count} onClick={() => setPeopleModal("following")} />
          </div>

          {ownProfile ? <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-end"><FileUpload label="Atualizar foto de perfil" accept="image/png,image/jpeg,image/webp" maxSizeMb={5} onFileSelected={setAvatarFile} /><button className="ce-primary-button" onClick={handleAvatarUpload} disabled={!avatarFile}>Salvar foto</button></div> : null}
          <SuccessState message={success} />
        </div>
      </section>

      <section className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="ce-card p-4"><Trophy className="text-brand-blue" /><strong className="mt-2 block text-xl">Nível {level}</strong><span className="text-sm text-slate-500">Progresso de estudos</span></div>
        <div className="ce-card p-4"><Award className="text-brand-blue" /><strong className="mt-2 block text-xl">📚 🎯 🧠</strong><span className="text-sm text-slate-500">Badges conquistadas</span></div>
        <div className="ce-card p-4"><Heart className="text-brand-blue" /><strong className="mt-2 block text-xl">{compactNumber(display?.likes_received_count || 0)}</strong><span className="text-sm text-slate-500">Curtidas recebidas</span></div>
      </section>

      <section className="mt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 rounded-full bg-slate-100 p-1">
            <button type="button" onClick={() => setActiveTab("posts")} className={`rounded-full px-4 py-2 text-sm font-black transition ${activeTab === "posts" ? "bg-white text-brand-blue shadow-sm" : "text-slate-500"}`}>Publicacoes</button>
            {ownProfile ? <button type="button" onClick={() => setActiveTab("saved")} className={`rounded-full px-4 py-2 text-sm font-black transition ${activeTab === "saved" ? "bg-white text-brand-blue shadow-sm" : "text-slate-500"}`}>Salvos</button> : null}
          </div>
          <span className="text-sm font-bold text-slate-500">{activeTab === "saved" ? mappedSavedPosts.length : mappedPosts.length} itens</span>
        </div>
        {activeTab === "saved" && mappedSavedPosts.length === 0 ? <div className="ce-card p-6 text-center text-sm font-bold text-slate-500">Você ainda não salvou nenhuma publicação.</div> : null}
        {activeTab === "posts" && mappedPosts.length === 0 ? <div className="ce-card p-6 text-center text-sm font-bold text-slate-500">Nenhuma publicação ainda.</div> : null}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(activeTab === "saved" ? mappedSavedPosts : mappedPosts).map((post) => <article key={post.id} className="group relative aspect-square overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200"><img src={post.mediaUrl || display?.avatar_url || currentStudent.cover} className="h-full w-full object-cover transition group-hover:scale-105" /><div className="absolute inset-0 hidden place-items-center bg-slate-950/45 text-white group-hover:grid"><span className="flex gap-4 text-sm font-black"><span>♥ {post.likes}</span><span>💬 {post.comments}</span></span></div></article>)}
        </div>
        <div className="mt-6 space-y-4">{(activeTab === "saved" ? mappedSavedPosts : mappedPosts).map((post) => <PostCard key={`full-${activeTab}-${post.id}`} post={post} />)}</div>
      </section>
      {peopleModal ? <PeopleModal title={peopleModal === "followers" ? "Seguidores" : "Seguindo"} people={peopleModal === "followers" ? followers : following} onClose={() => setPeopleModal(null)} /> : null}
    </main>
  );
}
