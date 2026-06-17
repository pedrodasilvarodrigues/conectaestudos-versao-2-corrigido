import { Filter, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import MaterialCard from "../components/shared/MaterialCard.jsx";
import PageHeader from "../components/shared/PageHeader.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { getMaterialFeed } from "../services/feedService.js";

function mapMaterialRow(row) {
  return {
    id: row.material_id,
    kind: row.material_type || row.post_type,
    subject: row.material_subject || "Geral",
    material: {
      id: row.material_id,
      title: row.material_title || "Material",
      description: row.material_description || row.description || "",
      fileInfo: row.material_type || "material",
      fileName: row.material_file_url ? row.material_file_url.split("/").pop() : "arquivo",
      fileSize: "Arquivo",
      theme: "from-blue-600 to-emerald-600"
    }
  };
}

export default function Materials() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("Todos");

  async function loadMaterials() {
    setLoading(true);
    setError("");
    try {
      setRows((await getMaterialFeed()).map(mapMaterialRow));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMaterials();
  }, []);

  const subjects = useMemo(() => ["Todos", ...new Set(rows.map((item) => item.subject).filter(Boolean))], [rows]);
  const visibleRows = useMemo(
    () => rows.filter((item) => filter === "Todos" || item.subject === filter),
    [rows, filter]
  );

  return (
    <main className="ce-page">
      <PageHeader
        eyebrow="Biblioteca social"
        title="Materiais de estudo"
        description="Encontre PDFs, mapas mentais, listas, simulados e repertorios publicados pela comunidade."
        action={
          <Link to="/home" className="ce-primary-button">
            <Plus size={18} /> Publicar no feed
          </Link>
        }
      />

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {subjects.map((item, index) => (
          <button key={item} className={`ce-chip ${filter === item ? "ce-chip-active" : ""}`} onClick={() => setFilter(item)}>
            {index === 0 ? <Filter size={15} /> : null}
            {item}
          </button>
        ))}
      </div>

      {loading ? <LoadingState label="Carregando materiais..." /> : null}
      {error ? <ErrorState message={error} onRetry={loadMaterials} /> : null}
      {!loading && !error && visibleRows.length === 0 ? (
        <EmptyState
          title="Nenhum material encontrado"
          description="Assim que a comunidade publicar novos materiais, eles aparecem aqui."
        />
      ) : null}

      {!loading && !error && visibleRows.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleRows.map((item) => (
            <MaterialCard key={item.id} material={item.material} subject={item.subject} kind={item.kind} />
          ))}
        </section>
      ) : null}
    </main>
  );
}
