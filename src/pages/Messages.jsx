import { ImagePlus, Paperclip, Search, Send, Smile } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import PageHeader from "../components/shared/PageHeader.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { getMyConversations, getPrivateMessages, reactToMessage, sendPrivateMessage, subscribeToPrivateMessages } from "../services/chatService.js";
import { uploadPrivateFile } from "../services/storageService.js";

export default function Messages() {
  const { user } = useAuth();
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [body, setBody] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      if (!user) return;
      setLoading(true);
      try {
        const rows = await getMyConversations(user.id);
        setConversations(rows);
        setSelected(location.state?.conversationId || rows[0]?.conversation_id || null);
      } catch (err) { console.warn("Falha ao carregar conversas", err); setError("Adicione mais pessoas para começar a conversar."); } finally { setLoading(false); }
    }
    load();
  }, [user, location.state]);

  useEffect(() => {
    if (!selected) return;
    getPrivateMessages(selected).then(setChatMessages).catch((err) => { console.warn("Falha ao carregar mensagens", err); setError("Não há membros nesta conversa ainda."); });
    const channel = subscribeToPrivateMessages(selected, (payload) => setChatMessages((current) => [...current, payload.new]));
    return () => channel.unsubscribe();
  }, [selected]);

  async function handleSend(event) {
    event.preventDefault();
    if (!selected || !user || (!body.trim() && !file)) return;
    let fileUrl = null;
    if (file) fileUrl = await uploadPrivateFile({ bucket: "chat-files", path: `${user.id}/${Date.now()}-${file.name}`, file });
    await sendPrivateMessage({ conversationId: selected, senderId: user.id, body: body.trim() || file?.name || "Arquivo", fileUrl });
    setBody("");
    setFile(null);
  }

  async function handleReaction(message, emoji) {
    if (!selected || !user) return;
    await reactToMessage({ conversationId: selected, messageId: message.id, senderId: user.id, emoji });
  }

  return (
    <main className="ce-page">
      <PageHeader eyebrow="Direct" title="Mensagens" description="Converse com colegas, envie anexos e reaja ao conteudo recebido." />
      <section className="ce-card grid min-h-[620px] overflow-hidden lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="border-b border-slate-200 lg:border-b-0 lg:border-r">
          <label className="m-4 flex h-11 items-center gap-3 rounded-card border border-slate-200 bg-brand-page px-3"><Search size={17} className="text-slate-500" /><input className="w-full bg-transparent text-sm outline-none" placeholder="Buscar conversa" /></label>
          <div className="space-y-1 px-3 pb-3">
            {conversations.map((c, index) => {
              const active = selected === c.conversation_id;
              return <button key={c.conversation_id} onClick={() => setSelected(c.conversation_id)} className={`flex w-full items-center gap-3 rounded-card p-3 text-left ${active ? "bg-blue-50" : "hover:bg-slate-50"}`}><span className="relative grid h-11 w-11 place-items-center rounded-full bg-brand-blue text-sm font-extrabold text-white">C{index + 1}<i className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-extrabold">Conversa {index + 1}</span><span className="block truncate text-xs text-slate-500">Online agora</span></span></button>;
            })}
          </div>
        </aside>
        <section className="flex min-h-[520px] flex-col">
          <div className="flex items-center gap-3 border-b border-slate-200 p-4"><span className="relative grid h-11 w-11 place-items-center rounded-full bg-brand-blue text-sm font-extrabold text-white">GE<i className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" /></span><div><h2 className="font-extrabold">{selected ? `Conversa ${conversations.findIndex((item) => item.conversation_id === selected) + 1}` : "Conversas privadas"}</h2><p className="text-xs text-emerald-600">Online • histórico em tempo real</p></div></div>
          <div className="flex-1 space-y-4 bg-brand-page p-4">
            {loading ? <LoadingState label="Carregando conversas..." /> : null}
            {error ? <EmptyState title={error} description="Tente iniciar uma nova conversa pelo perfil de outro estudante." /> : null}
            {!loading && !error && !selected ? <EmptyState title="Nenhuma conversa selecionada" description="Quando você conversar com estudantes, o histórico aparece aqui." /> : null}
            {chatMessages.map((message) => (
              <div key={message.id} className={`group max-w-[78%] rounded-2xl p-3 text-sm leading-6 shadow-sm ${message.sender_id === user?.id ? "ml-auto bg-brand-blue text-white" : "bg-white"}`}>
                {message.file_url ? <a href={message.file_url} target="_blank" rel="noreferrer" className="mb-2 block rounded-xl bg-white/15 p-2 font-bold underline">Abrir anexo</a> : null}
                {message.body}
                <div className="mt-2 hidden gap-1 group-hover:flex">{["👍", "❤️", "🔥"].map((emoji) => <button key={emoji} type="button" onClick={() => handleReaction(message, emoji)} className="rounded-full bg-white/80 px-2 py-1 text-xs text-slate-800">{emoji}</button>)}</div>
              </div>
            ))}
          </div>
          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-200 p-3">
            <label className="ce-icon-button"><Paperclip size={19} /><input type="file" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} /></label>
            <label className="ce-icon-button"><ImagePlus size={19} /><input type="file" accept="image/*" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} /></label>
            <input value={body} onChange={(event) => setBody(event.target.value)} className="h-11 flex-1 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue" placeholder={file ? `Anexo: ${file.name}` : "Escreva para a conversa..."} />
            <button type="button" className="ce-icon-button"><Smile size={19} /></button>
            <button className="ce-primary-button" disabled={!selected || (!body.trim() && !file)}><Send size={17} /><span className="hidden sm:inline">Enviar</span></button>
          </form>
        </section>
      </section>
    </main>
  );
}
