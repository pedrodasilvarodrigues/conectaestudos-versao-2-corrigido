import { AlertTriangle } from "lucide-react";
export default function SweetAlert({open,title,text,onConfirm,onCancel}) {
 if(!open) return null;
 return <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4 backdrop-blur-sm">
  <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
   <div className="flex items-center gap-3"><AlertTriangle/><h3 className="text-xl font-black">{title}</h3></div>
   <p className="mt-3">{text}</p>
   <div className="mt-6 flex justify-end gap-3">
    <button className="ce-secondary-button px-4 py-2" onClick={onCancel}>Cancelar</button>
    <button className="ce-primary-button px-4 py-2" onClick={onConfirm}>Confirmar</button>
   </div>
  </div>
 </div>
}