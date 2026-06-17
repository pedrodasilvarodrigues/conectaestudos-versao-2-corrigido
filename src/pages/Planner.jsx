import { BookOpenCheck, CalendarDays, CheckCircle2, Clock, Edit3, Flag, Plus, RotateCcw, Target, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import PageHeader from "../components/shared/PageHeader.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { createPlannerTask, deletePlannerTask, getPlannerTasks, updatePlannerTask } from "../services/studyService.js";

function toInputDateTime(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

function getWeekDays(selectedDate) {
  const base = new Date(selectedDate);
  const day = base.getDay() === 0 ? 6 : base.getDay() - 1;
  const monday = new Date(base);
  monday.setDate(base.getDate() - day);
  monday.setHours(0, 0, 0, 0);
  return ["Seg", "Ter", "Qua", "Qui", "Sex", "Sab", "Dom"].map((label, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return { label, date, key: date.toISOString().slice(0, 10) };
  });
}

function StatusPill({ status }) {
  const styles = {
    completed: "bg-emerald-50 text-emerald-700",
    in_progress: "bg-blue-50 text-brand-blue",
    pending: "bg-amber-50 text-amber-700",
    scheduled: "bg-blue-50 text-brand-blue",
    postponed: "bg-rose-50 text-rose-700"
  };
  const labels = { completed: "Concluida", in_progress: "Em andamento", pending: "Pendente", scheduled: "Agendada", postponed: "Reagendada" };
  return <span className={`rounded-card px-3 py-2 text-xs font-extrabold ${styles[status] || styles.pending}`}>{labels[status] || "Pendente"}</span>;
}

export default function Planner() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [draft, setDraft] = useState({ title: "", subject: "", scheduledStart: toInputDateTime(), status: "pending" });

  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate]);
  const selectedKey = selectedDate.toISOString().slice(0, 10);

  async function loadTasks() {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      setTasks(await getPlannerTasks(user.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadTasks(); }, [user]);

  function openCreateForm(date = selectedDate) {
    setEditingTaskId(null);
    setDraft({ title: "", subject: "", scheduledStart: toInputDateTime(date), status: "pending" });
    setShowForm(true);
  }

  function openEditForm(task) {
    setEditingTaskId(task.id);
    setDraft({
      title: task.title || "",
      subject: task.subject || "",
      scheduledStart: toInputDateTime(task.scheduled_start || new Date()),
      status: task.status || "pending"
    });
    setShowForm(true);
  }

  async function handleSubmitTask(event) {
    event?.preventDefault();
    if (!draft.title.trim() || !user) return;
    setSaving(true);
    try {
      const payload = {
        title: draft.title.trim(),
        subject: draft.subject.trim() || "Geral",
        scheduled_start: new Date(draft.scheduledStart).toISOString(),
        status: draft.status
      };
      if (editingTaskId) {
        await updatePlannerTask(editingTaskId, payload);
      } else {
        await createPlannerTask({
          profileId: user.id,
          planId: null,
          title: payload.title,
          subject: payload.subject,
          scheduledStart: payload.scheduled_start,
          status: payload.status
        });
      }
      setShowForm(false);
      setEditingTaskId(null);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(taskId, status) {
    await updatePlannerTask(taskId, { status, completed_at: status === "completed" ? new Date().toISOString() : null });
    await loadTasks();
  }

  const tasksByDay = useMemo(() => {
    return tasks.reduce((acc, task) => {
      const key = task.scheduled_start ? new Date(task.scheduled_start).toISOString().slice(0, 10) : "";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  }, [tasks]);

  const selectedTasks = tasks.filter((task) => !task.scheduled_start || new Date(task.scheduled_start).toISOString().slice(0, 10) === selectedKey);
  const completedCount = tasks.filter((task) => task.status === "completed").length;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <main className="ce-page">
      <PageHeader
        eyebrow="Sistema de estudos"
        title="Planner academico"
        description="Crie, edite, conclua e organize suas tarefas de estudo em uma agenda funcional conectada ao Supabase."
        action={<button type="button" className="ce-primary-button" onClick={() => openCreateForm()}><Plus size={18} />Nova atividade</button>}
      />

      {showForm ? (
        <form onSubmit={handleSubmitTask} className="ce-card mb-5 grid gap-3 p-4 lg:grid-cols-[1.2fr_.8fr_210px_160px_auto]">
          <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className="h-11 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue" placeholder="Titulo da tarefa" />
          <input value={draft.subject} onChange={(event) => setDraft({ ...draft, subject: event.target.value })} className="h-11 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue" placeholder="Materia" />
          <input type="datetime-local" value={draft.scheduledStart} onChange={(event) => setDraft({ ...draft, scheduledStart: event.target.value })} className="h-11 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue" />
          <select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })} className="h-11 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue">
            <option value="pending">Pendente</option>
            <option value="in_progress">Em andamento</option>
            <option value="scheduled">Agendada</option>
            <option value="completed">Concluida</option>
          </select>
          <div className="flex gap-2">
            <button className="ce-primary-button" disabled={saving}>{saving ? "Salvando..." : editingTaskId ? "Atualizar" : "Salvar"}</button>
            <button type="button" className="ce-chip" onClick={() => setShowForm(false)}><X size={16} /></button>
          </div>
        </form>
      ) : null}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <section className="ce-card p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CalendarDays size={19} className="text-brand-blue" />
                <h2 className="font-extrabold">Calendario da semana</h2>
              </div>
              <button className="ce-chip" type="button" onClick={() => setSelectedDate(new Date())}>Semana atual</button>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {weekDays.map(({ label, date, key }) => {
                const active = key === selectedKey;
                return (
                  <button key={key} type="button" onClick={() => setSelectedDate(date)} className={`rounded-card border p-3 text-center transition hover:border-blue-200 ${active ? "border-blue-200 bg-blue-50 text-brand-blue" : "border-slate-200 bg-white"}`}>
                    <span className="text-xs font-extrabold">{label}</span>
                    <strong className="mt-2 block text-lg">{date.getDate()}</strong>
                    {tasksByDay[key] ? <span className="mx-auto mt-2 grid h-5 min-w-5 place-items-center rounded-full bg-brand-blue px-1 text-[10px] font-black text-white">{tasksByDay[key]}</span> : null}
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-950"><BookOpenCheck size={20} className="text-brand-blue" /> Tarefas do dia</h2>
              <button className="ce-chip" type="button" onClick={() => openCreateForm(selectedDate)}><Plus size={16} />Adicionar tarefa</button>
            </div>
            <div className="space-y-3">
              {loading ? <LoadingState label="Carregando tarefas..." /> : null}
              {error ? <ErrorState message={error} onRetry={loadTasks} /> : null}
              {!loading && !error && selectedTasks.length === 0 ? <EmptyState title="Nenhuma tarefa nesse dia" description="Crie uma tarefa para essa data ou escolha outro dia da semana." /> : null}
              {selectedTasks.map((task) => {
                const time = task.scheduled_start ? new Date(task.scheduled_start).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "--:--";
                return (
                  <article key={task.id} className="ce-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                    <span className="grid h-12 w-16 place-items-center rounded-card bg-slate-100 text-sm font-extrabold text-slate-800">{time}</span>
                    <span className="min-w-0 flex-1">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">{task.subject || "Geral"}</span>
                      <h3 className="font-extrabold">{task.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">Planner de estudos</p>
                    </span>
                    <StatusPill status={task.status || "pending"} />
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className="ce-chip" onClick={() => changeStatus(task.id, task.status === "completed" ? "pending" : "completed")}><CheckCircle2 size={16} />{task.status === "completed" ? "Reabrir" : "Concluir"}</button>
                      <button type="button" className="ce-chip" onClick={() => changeStatus(task.id, "in_progress")}><Clock size={16} />Iniciar</button>
                      <button type="button" className="ce-chip" onClick={() => openEditForm(task)}><Edit3 size={16} />Editar</button>
                      <button type="button" className="ce-chip" onClick={() => deletePlannerTask(task.id).then(loadTasks)}><Trash2 size={16} />Excluir</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="ce-card p-4">
            <h2 className="font-extrabold">Progresso geral</h2>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-gradient-to-r from-brand-blue to-emerald-500" style={{ width: `${progress}%` }} /></div>
            <p className="mt-3 text-sm leading-6 text-slate-600">{completedCount} de {tasks.length} tarefas concluidas.</p>
          </section>
          <section className="ce-card p-4">
            <h2 className="mb-3 flex items-center gap-2 font-extrabold"><Target size={19} className="text-brand-blue" /> Metas acessiveis</h2>
            <button type="button" className="ce-primary-button w-full" onClick={() => openCreateForm()}><Plus size={16} />Criar meta como tarefa</button>
            <p className="mt-3 text-sm leading-6 text-slate-600">Use o formulario para registrar metas, provas, revisoes e atividades com data.</p>
          </section>
          <section className="ce-card p-4">
            <h2 className="mb-3 flex items-center gap-2 font-extrabold"><RotateCcw size={19} className="text-brand-blue" /> Revisoes</h2>
            <button type="button" className="ce-chip w-full justify-center" onClick={() => openCreateForm()}><Flag size={16} />Agendar revisao</button>
          </section>
        </aside>
      </section>
    </main>
  );
}
