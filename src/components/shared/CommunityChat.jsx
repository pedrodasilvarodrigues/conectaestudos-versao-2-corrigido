import { Hash, Paperclip, Send } from "lucide-react";
import { EmptyState } from "./AsyncState.jsx";

export default function CommunityChat({ communityName, onlineCount = 0, messages = [], value, onChange, onSubmit, onAttachment, sending = false }) {
  return (
    <section className="ce-card flex h-[460px] flex-col overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
        <Hash size={17} className="text-brand-blue" />
        <h2 className="text-sm font-extrabold">chat-geral</h2>
        <span className="ml-auto text-xs font-bold text-emerald-700">{onlineCount} online</span>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto bg-brand-page p-4">
        {messages.length === 0 ? (
          <EmptyState
            title="Nenhuma mensagem ainda"
            description="Comece a conversa da comunidade compartilhando uma duvida, resumo ou combinacao de estudo."
          />
        ) : null}
        {messages.map((message) => (
          <div key={message.id} className="flex gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-blue text-xs font-extrabold text-white">
              {(message.authorName || "CE").slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <strong className="text-sm text-slate-900">{message.authorName || "Estudante"}</strong>
                <span className="text-xs text-slate-400">{message.timeLabel}</span>
              </div>
              <p className="mt-1 rounded-card bg-white p-3 text-sm leading-5 text-slate-700 shadow-sm">{message.body}</p>
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-slate-200 p-3">
        <button type="button" className="ce-icon-button h-9 w-9" title="Compartilhar material" onClick={onAttachment}>
          <Paperclip size={18} />
        </button>
        <input
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          className="h-10 flex-1 rounded-card border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-blue"
          placeholder={`Conversar em ${communityName}`}
        />
        <button className="ce-primary-button h-10 px-3" disabled={sending || !value?.trim()}>
          <Send size={16} />
        </button>
      </form>
    </section>
  );
}
