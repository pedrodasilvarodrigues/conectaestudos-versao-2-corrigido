import { UploadCloud, X } from "lucide-react";
import { useMemo, useState } from "react";

export default function FileUpload({ label, accept, maxSizeMb = 10, onFileSelected }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const previewUrl = useMemo(() => {
    if (!file || !file.type.startsWith("image/")) return "";
    return URL.createObjectURL(file);
  }, [file]);

  function handleChange(event) {
    const nextFile = event.target.files?.[0];
    setError("");
    if (!nextFile) return;
    if (nextFile.size > maxSizeMb * 1024 * 1024) {
      setError(`Arquivo acima de ${maxSizeMb} MB.`);
      return;
    }
    setFile(nextFile);
    onFileSelected?.(nextFile);
  }

  function clearFile() {
    setFile(null);
    onFileSelected?.(null);
  }

  return (
    <div className="rounded-card border border-dashed border-slate-300 bg-brand-page p-4">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 text-center">
        <UploadCloud size={24} className="text-brand-blue" />
        <span className="text-sm font-extrabold text-slate-800">{label}</span>
        <span className="text-xs text-slate-500">Tipos aceitos: {accept}. Limite: {maxSizeMb} MB.</span>
        <input type="file" accept={accept} className="sr-only" onChange={handleChange} />
      </label>
      {error ? <p className="mt-3 text-sm font-bold text-rose-700">{error}</p> : null}
      {file ? (
        <div className="mt-3 flex items-center gap-3 rounded-card bg-white p-3">
          {previewUrl ? <img src={previewUrl} alt="Preview" className="h-14 w-14 rounded-card object-cover" /> : null}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold">{file.name}</span>
            <span className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
          </span>
          <button type="button" className="ce-icon-button h-8 w-8" onClick={clearFile}><X size={16} /></button>
        </div>
      ) : null}
    </div>
  );
}
