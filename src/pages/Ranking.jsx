import { Award, Flame, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../components/shared/PageHeader.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { useEffect, useMemo, useState } from "react";
import { getRanking } from "../services/rankingService.js";
import { compactNumber } from "../utils/format.js";

export default function Ranking() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRanking() {
    setLoading(true);
    setError("");
    try {
      setStudents(await getRanking());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRanking();
  }, []);

  const podium = useMemo(() => students.slice(0, 3), [students]);

  return (
    <main className="ce-page">
      <PageHeader
        eyebrow="Participacao saudavel"
        title="Ranking"
        description="Pontue por compartilhar bons materiais, manter constancia e fortalecer a comunidade."
      />

      {loading ? <LoadingState label="Carregando ranking..." /> : null}
      {error ? <ErrorState message={error} onRetry={loadRanking} /> : null}
      {!loading && !error && students.length === 0 ? (
        <EmptyState
          title="Ranking ainda sem dados"
          description="Assim que mais estudantes interagirem com o feed e as comunidades, o ranking aparece aqui."
        />
      ) : null}

      {!loading && !error && students.length > 0 ? (
        <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="ce-card overflow-hidden">
            {students.map((student, index) => (
              <Link
                key={student.id}
                to={`/perfil/${student.id}`}
                className="flex items-center gap-4 border-b border-slate-200 p-4 transition hover:bg-slate-50 last:border-b-0"
              >
                <span className={`grid h-11 w-11 place-items-center rounded-card text-sm font-extrabold ${index === 0 ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-700"}`}>
                  #{index + 1}
                </span>
                <img
                  src={student.avatar_url || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"}
                  alt={student.full_name}
                  className="h-12 w-12 rounded-full object-cover"
                />
                <span className="min-w-0 flex-1">
                  <strong className="block truncate">{student.full_name}</strong>
                  <span className="block truncate text-sm text-slate-500">
                    {student.grade || "Estudante"} • {student.school_name || "Comunidade ConectaEstudos"}
                  </span>
                </span>
                <strong className="text-brand-blue">{compactNumber(student.score)}</strong>
              </Link>
            ))}
          </div>

          <aside className="space-y-4">
            <section className="ce-card p-5">
              <Trophy className="text-amber-500" />
              <h2 className="mt-3 text-lg font-extrabold">
                {podium[0] ? `${podium[0].full_name} lidera a semana` : "Ranking semanal"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                O ranking valoriza materiais publicados, curtidas recebidas, comunidades e constancia de estudo.
              </p>
            </section>

            <section className="ce-card p-5">
              <h2 className="font-extrabold">Como pontuar</h2>
              <div className="mt-3 space-y-2 text-sm font-bold text-slate-600">
                <p className="flex gap-2"><Award size={17} className="text-brand-blue" /> Materiais publicados e respostas relevantes</p>
                <p className="flex gap-2"><Flame size={17} className="text-brand-blue" /> Sequencia de estudos no perfil</p>
                <p className="flex gap-2"><Trophy size={17} className="text-brand-blue" /> Curtidas e impacto na comunidade</p>
              </div>
            </section>
          </aside>
        </section>
      ) : null}
    </main>
  );
}
