import { FileText, Images, Send, Video, X } from "lucide-react";
import { useState } from "react";
import { createMaterialPost } from "../../services/feedService.js";
import { uploadFile, uploadPrivateFile } from "../../services/storageService.js";
import { ErrorState, SuccessState } from "./AsyncState.jsx";

export default function PostComposer({ user, communityId = null, onCreated, onClose }) {
  const [form, setForm] = useState({ title: "", subject: "", description: "" });
  const [mediaFiles, setMediaFiles] = useState([]);
  const [pdfFile, setPdfFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!user) return;
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      let mediaUrl = null;
      let mediaType = null;
      let fileUrl = null;
      let materialType = "text";
      const selectedMedia = mediaFiles[0];

      if (selectedMedia) {
        const isVideo = selectedMedia.type.startsWith("video/");
        const bucket = isVideo ? "post-videos" : "post-images";
        mediaType = isVideo ? "video" : "image";
        mediaUrl = await uploadFile({ bucket, path: `${user.id}/${Date.now()}-${selectedMedia.name}`, file: selectedMedia });
      }

      if (pdfFile) {
        materialType = "pdf";
        fileUrl = await uploadPrivateFile({ bucket: "materials", path: `${user.id}/${Date.now()}-${pdfFile.name}`, file: pdfFile });
      }

      await createMaterialPost({
        userId: user.id,
        title: form.title,
        subject: form.subject || "Geral",
        description: form.description,
        materialType,
        fileUrl,
        communityId,
        mediaUrl,
        mediaType
      });

      setSuccess("Publicação criada com sucesso.");
      onCreated?.();
      setTimeout(() => onClose?.(), 700);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/28 p-4 backdrop-blur-sm">
      <form onSubmit={handleSubmit} className="ce-card max-h-[92vh] w-full max-w-2xl overflow-y-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">Nova publicação</p>
            <h2 className="text-xl font-extrabold">Compartilhar material</h2>
            <p className="mt-1 text-sm text-slate-500">Publique textos, imagens, vídeos e PDFs em um feed mais visual.</p>
          </div>
          <button type="button" className="ce-icon-button" onClick={onClose}><X size={19} /></button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="text-sm font-bold text-slate-700">Título</span>
            <input aria-label="Titulo" value={form.title} onChange={(event) => update("title", event.target.value)} required className="ce-input mt-2 h-11 w-full" />
          </label>
          <label>
            <span className="text-sm font-bold text-slate-700">Matéria</span>
            <input aria-label="Materia" value={form.subject} onChange={(event) => update("subject", event.target.value)} className="ce-input mt-2 h-11 w-full" />
          </label>
          <div className="flex items-end gap-2 text-xs font-bold text-slate-500">
            <span className="inline-flex items-center gap-1"><Images size={14} /> múltiplas mídias</span>
            <span className="inline-flex items-center gap-1"><Video size={14} /> vídeo</span>
            <span className="inline-flex items-center gap-1"><FileText size={14} /> PDF</span>
          </div>
          <label className="sm:col-span-2">
            <span className="text-sm font-bold text-slate-700">Descrição</span>
            <textarea aria-label="Descricao" value={form.description} onChange={(event) => update("description", event.target.value)} required className="ce-input mt-2 min-h-32 w-full p-3" />
          </label>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <span className="text-sm font-black text-slate-800">Imagens ou vídeo</span>
            <p className="mt-1 text-xs text-slate-500">Selecione uma ou mais imagens. A primeira aparecerá no feed.</p>
            <input className="mt-3 block w-full text-sm" type="file" multiple accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime" onChange={(event) => setMediaFiles(Array.from(event.target.files || []))} />
            {mediaFiles.length ? <p className="mt-2 text-xs font-bold text-brand-blue">{mediaFiles.length} arquivo(s) selecionado(s)</p> : null}
          </label>
          <label className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <span className="text-sm font-black text-slate-800">PDF anexo</span>
            <p className="mt-1 text-xs text-slate-500">Opcional, para resumos, listas ou simulados.</p>
            <input className="mt-3 block w-full text-sm" type="file" accept="application/pdf" onChange={(event) => setPdfFile(event.target.files?.[0] || null)} />
            {pdfFile ? <p className="mt-2 text-xs font-bold text-brand-blue">{pdfFile.name}</p> : null}
          </label>
        </div>

        <div className="mt-4 space-y-3">
          {error ? <ErrorState message={error} /> : null}
          <SuccessState message={success} />
        </div>

        <button className="ce-primary-button mt-4 w-full" disabled={loading}>
          <Send size={18} /> {loading ? "Publicando..." : "Publicar no feed"}
        </button>
      </form>
    </div>
  );
}
