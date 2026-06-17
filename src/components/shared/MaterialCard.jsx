import { Bookmark, FileText } from "lucide-react";
import { Link } from "react-router-dom";

export default function MaterialCard({ material, subject, kind, compact = false }) {
  return (
    <Link to={`/material/${material.id}`} className="block overflow-hidden rounded-card border border-slate-200 bg-brand-page transition hover:border-blue-200 hover:shadow-soft">
      {!compact ? (
        <div className="grid min-h-[156px] grid-cols-1 bg-white sm:grid-cols-[1.05fr_.95fr]">
          <div className={`flex flex-col justify-between bg-gradient-to-br ${material.theme} p-5 text-white`}>
            <span className="w-fit rounded-card bg-white/20 px-2.5 py-1.5 text-xs font-extrabold">{kind}</span>
            <h3 className="mt-8 text-2xl font-extrabold leading-tight">{material.title}</h3>
          </div>
          <div className="hidden content-center gap-3 bg-white p-5 sm:grid">
            <span className="h-2.5 rounded-full bg-slate-200" />
            <span className="h-2.5 w-4/5 rounded-full bg-slate-200" />
            <span className="h-2.5 w-2/3 rounded-full bg-slate-200" />
            <div className="mt-2 rounded-card border border-slate-200 bg-brand-page p-3">
              <span className="block h-2.5 rounded-full bg-slate-200" />
              <span className="mt-2 block h-2.5 w-2/3 rounded-full bg-slate-200" />
            </div>
          </div>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-3 border-t border-slate-200 p-3">
        <span className="min-w-0">
          <span className="flex items-center gap-2 truncate text-sm font-extrabold text-slate-900">
            <FileText size={16} className="shrink-0 text-brand-blue" />
            {material.title}
          </span>
          <span className="mt-1 block truncate text-xs text-slate-500">{material.fileInfo}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-card bg-blue-50 px-2.5 py-1.5 text-xs font-extrabold text-brand-blue">
          <Bookmark size={13} />
          {subject}
        </span>
      </div>
    </Link>
  );
}
