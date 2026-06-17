import { ArrowRight, BookOpen, Brain, GraduationCap, Users } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  { icon: BookOpen, title: "Feed de materiais", text: "Resumos, mapas mentais, listas e repertorios em um fluxo social." },
  { icon: Users, title: "Comunidades vivas", text: "Grupos por materia, serie, curso tecnico, vestibular e ENEM." },
  { icon: Brain, title: "Rotina academica", text: "Planner, flashcards e materiais salvos trabalhando juntos." }
];

export default function Landing() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-card bg-brand-blue text-white">
            <GraduationCap size={23} />
          </span>
          <span className="text-lg font-extrabold">ConectaEstudos</span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link to="/login" className="rounded-card px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100">Entrar</Link>
          <Link to="/cadastro" className="ce-primary-button">Criar conta</Link>
        </nav>
      </header>

      <section className="ce-page grid min-h-[calc(100vh-84px)] items-center gap-10 lg:grid-cols-[.92fr_1.08fr]">
        <div>
          <p className="mb-4 w-fit rounded-card bg-blue-50 px-3 py-2 text-sm font-extrabold text-brand-blue">Startup educacional brasileira</p>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-slate-950 sm:text-6xl">
            A comunidade digital para estudar junto e chegar mais longe.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Compartilhe materiais, participe de grupos, organize sua rotina e revise com flashcards em uma experiencia social feita para estudantes.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/cadastro" className="ce-primary-button h-12 px-5">
              Comecar agora <ArrowRight size={18} />
            </Link>
            <Link to="/cadastro" className="inline-flex h-12 items-center rounded-card border border-slate-200 bg-white px-5 text-sm font-extrabold text-slate-700 shadow-soft">
              Conhecer por dentro
            </Link>
          </div>
        </div>

        <div className="ce-card overflow-hidden">
          <div className="border-b border-slate-200 p-4">
            <div className="h-3 w-36 rounded-full bg-slate-200" />
          </div>
          <div className="grid gap-4 p-4 sm:grid-cols-[.85fr_1.15fr]">
            <div className="space-y-3">
              <div className="h-40 rounded-card bg-gradient-to-br from-brand-blue to-emerald-500" />
              <div className="rounded-card border border-slate-200 p-3">
                <div className="h-3 w-3/4 rounded-full bg-slate-200" />
                <div className="mt-2 h-3 w-1/2 rounded-full bg-slate-200" />
              </div>
            </div>
            <div className="space-y-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="rounded-card border border-slate-200 bg-brand-page p-4">
                    <Icon className="text-brand-blue" size={22} />
                    <h2 className="mt-3 font-extrabold">{feature.title}</h2>
                    <p className="mt-1 text-sm leading-5 text-slate-600">{feature.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
