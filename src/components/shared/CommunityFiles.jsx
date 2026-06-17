import { Download, FileText, Upload } from "lucide-react";

export default function CommunityFiles({ files = [], onUpload }) {
  return (
    <section className="ce-card p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-extrabold text-slate-950">Arquivos da comunidade</h2>
        <button type="button" onClick={onUpload} className="inline-flex h-8 items-center gap-1.5 rounded-card bg-blue-50 px-2.5 text-xs font-extrabold text-brand-blue">
          <Upload size={14} /> Enviar
        </button>
      </div>
      <div className="space-y-2">
        {files.length === 0 ? <p className="text-sm text-slate-500">Nenhum arquivo compartilhado ainda.</p> : null}
        {files.map((file) => (
          <a
            key={file.id || file.file_url || file.title}
            href={file.file_url || "#"}
            target={file.file_url ? "_blank" : undefined}
            rel={file.file_url ? "noreferrer" : undefined}
            className="flex w-full items-center gap-3 rounded-card border border-slate-200 bg-white p-3 text-left transition hover:border-blue-200 hover:bg-blue-50/50"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-card bg-blue-50 text-brand-blue">
              <FileText size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-slate-800">{file.title || "Arquivo compartilhado"}</span>
              <span className="block text-xs text-slate-500">{file.type || "material"}</span>
            </span>
            <Download size={16} className="text-slate-500" />
          </a>
        ))}
      </div>
    </section>
  );
}
