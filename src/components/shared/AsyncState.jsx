export function LoadingState({ label = "Carregando..." }) {
  return (
    <div className="ce-card p-6 text-center">
      <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-brand-blue" />
      <p className="mt-3 text-sm font-bold text-slate-500">{label}</p>
    </div>
  );
}

export function EmptyState({ title = "Nada por aqui ainda", description = "Quando houver novidades, elas aparecem aqui.", action }) {
  return (
    <div className="ce-card p-8 text-center">
      <h3 className="text-lg font-extrabold text-slate-950">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message = "Nao foi possivel carregar os dados.", onRetry }) {
  return (
    <div className="ce-card border-rose-200 bg-rose-50 p-5 text-center">
      <p className="text-sm font-bold text-rose-700">{message}</p>
      {onRetry ? <button className="ce-chip mt-3" onClick={onRetry}>Tentar novamente</button> : null}
    </div>
  );
}

export function SuccessState({ message }) {
  if (!message) return null;
  return <p className="rounded-card bg-emerald-50 p-3 text-sm font-bold text-emerald-700">{message}</p>;
}
