import { Bell, Eye, Lock, Palette, Shield, Sun, Type, User } from "lucide-react";
import { useState } from "react";
import PageHeader from "../components/shared/PageHeader.jsx";
import FileUpload from "../components/shared/FileUpload.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useAccessibility } from "../contexts/AccessibilityContext.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { currentStudent } from "../data/mockData.js";
import { updateProfile } from "../services/profileService.js";
import { uploadFile } from "../services/storageService.js";

const sections = [
  { icon: User, title: "Perfil publico", text: "Nome, foto, bio e etapa de estudo." },
  { icon: Shield, title: "Privacidade", text: "Quem pode ver seu perfil e enviar mensagens." },
  { icon: Bell, title: "Notificacoes", text: "Lembretes, comentarios, comunidades e planner." },
  { icon: Lock, title: "Seguranca", text: "Senha, sessoes ativas e recuperacao." },
  { icon: Palette, title: "Acessibilidade", text: "Preferencias visuais e conforto de leitura." }
];

export default function Settings() {
  const { profile, refreshProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const accessibility = useAccessibility();
  const [activeSection, setActiveSection] = useState("Perfil publico");
  const [form, setForm] = useState({
    full_name: profile?.full_name || currentStudent.name,
    grade: profile?.grade || currentStudent.grade,
    school_name: profile?.school_name || currentStudent.school,
    bio: profile?.bio || currentStudent.bio,
    privacy: profile?.privacy || "public"
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    if (!profile?.id) return;
    let avatarUrl = profile?.avatar_url || null;
    if (avatarFile) {
      avatarUrl = await uploadFile({ bucket: "avatars", path: `${profile.id}/avatar-settings-${Date.now()}-${avatarFile.name}`, file: avatarFile });
    }
    await updateProfile(profile.id, { ...form, avatar_url: avatarUrl, theme_preference: theme });
    await refreshProfile();
    setAvatarFile(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  return (
    <main className="ce-page">
      <PageHeader eyebrow="Conta" title="Configuracoes" description="Controle sua identidade academica, privacidade, notificacoes e preferencias." />
      <section className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="ce-card h-fit p-3">
          {sections.map((section, index) => {
            const Icon = section.icon;
            return (
              <button type="button" key={section.title} onClick={() => setActiveSection(section.title)} className={`flex w-full items-center gap-3 rounded-card p-3 text-left ${activeSection === section.title ? "bg-blue-50 text-brand-blue" : "text-slate-600 hover:bg-slate-50"}`}>
                <Icon size={18} />
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold">{section.title}</span>
                  <span className="block text-xs text-slate-500">{section.text}</span>
                </span>
              </button>
            );
          })}
        </aside>
        <form className="ce-card p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <img src={profile?.avatar_url || currentStudent.avatar} alt={profile?.full_name || currentStudent.name} className="h-20 w-20 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-slate-900">{activeSection}</p>
              <p className="mt-1 text-sm text-slate-500">{sections.find((item) => item.title === activeSection)?.text}</p>
            </div>
          </div>
          <div className="mt-4">
            <FileUpload label="Alterar foto do perfil" accept="image/png,image/jpeg,image/webp" maxSizeMb={5} onFileSelected={setAvatarFile} />
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="text-sm font-bold text-slate-700">Nome</span>
              <input value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" />
            </label>
            <label>
              <span className="text-sm font-bold text-slate-700">Serie/etapa</span>
              <input value={form.grade} onChange={(event) => setForm({ ...form, grade: event.target.value })} className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" />
            </label>
            <label>
              <span className="text-sm font-bold text-slate-700">Escola</span>
              <input value={form.school_name} onChange={(event) => setForm({ ...form, school_name: event.target.value })} className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue" />
            </label>
            <label>
              <span className="text-sm font-bold text-slate-700">Tema</span>
              <select value={theme} onChange={(event) => setTheme(event.target.value)} className="mt-2 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue">
                <option value="light">Claro</option>
                <option value="dark">Escuro</option>
              </select>
            </label>
            <label className="sm:col-span-2">
              <span className="text-sm font-bold text-slate-700">Bio academica</span>
              <textarea value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} className="mt-2 min-h-28 w-full rounded-card border border-slate-200 bg-brand-page p-3 outline-none focus:border-brand-blue" />
            </label>


            {activeSection === "Acessibilidade" ? (
              <div className="sm:col-span-2 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 dark:border-slate-700 dark:bg-slate-800">
                <span className="text-sm font-black text-slate-900 dark:text-slate-50">Preferências de acessibilidade</span>
                <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">Esses ajustes ficam salvos neste navegador e valem para todas as telas do ConectaEstudos.</p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                    <span className="flex items-center gap-2 text-sm font-black text-slate-800 dark:text-slate-100"><Type size={17} /> Tamanho das letras</span>
                    <input type="range" min="85" max="130" value={accessibility.settings.fontScale} onChange={(event) => accessibility.setFontScale(event.target.value)} className="mt-3 w-full" />
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{accessibility.settings.fontScale}%</span>
                  </label>

                  <label className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                    <span className="flex items-center gap-2 text-sm font-black text-slate-800 dark:text-slate-100"><Sun size={17} /> Claridade do site</span>
                    <input type="range" min="70" max="130" value={accessibility.settings.brightness} onChange={(event) => accessibility.setBrightness(event.target.value)} className="mt-3 w-full" />
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{accessibility.settings.brightness}%</span>
                  </label>

                  <label className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                    <span className="flex items-center gap-2 text-sm font-black text-slate-800 dark:text-slate-100"><Eye size={17} /> Opacidade das telas</span>
                    <input type="range" min="70" max="100" value={accessibility.settings.opacity} onChange={(event) => accessibility.setOpacity(event.target.value)} className="mt-3 w-full" />
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{accessibility.settings.opacity}%</span>
                  </label>

                  <label className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                    <span className="text-sm font-black text-slate-800 dark:text-slate-100">Botão de acessibilidade nas telas</span>
                    <span className="mt-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">Ative ou oculte o botão flutuante que aparece no canto da plataforma.</span>
                    <select value={accessibility.settings.showButton ? "yes" : "no"} onChange={(event) => accessibility.setShowButton(event.target.value === "yes")} className="mt-3 h-11 w-full rounded-card border border-slate-200 bg-brand-page px-3 outline-none focus:border-brand-blue dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                      <option value="yes">Mostrar botão</option>
                      <option value="no">Ocultar botão</option>
                    </select>
                  </label>
                </div>
              </div>
            ) : null}

            <div className="sm:col-span-2 rounded-2xl border border-slate-200 bg-white p-4">
              <span className="text-sm font-black text-slate-800">Privacidade do perfil</span>
              <p className="mt-1 text-sm text-slate-500">Escolha quem pode visualizar e interagir com seu perfil.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={`cursor-pointer rounded-2xl border p-4 ${form.privacy === "public" ? "border-brand-blue bg-blue-50" : "border-slate-200 bg-white"}`}>
                  <input type="radio" name="privacy" value="public" checked={form.privacy === "public"} onChange={(event) => setForm({ ...form, privacy: event.target.value })} className="sr-only" />
                  <span className="block text-sm font-black text-slate-900">Perfil público</span>
                  <span className="mt-1 block text-xs font-semibold text-slate-500">Qualquer estudante autenticado pode ver, seguir e interagir.</span>
                </label>
                <label className={`cursor-pointer rounded-2xl border p-4 ${form.privacy === "private" ? "border-brand-blue bg-blue-50" : "border-slate-200 bg-white"}`}>
                  <input type="radio" name="privacy" value="private" checked={form.privacy === "private"} onChange={(event) => setForm({ ...form, privacy: event.target.value })} className="sr-only" />
                  <span className="block text-sm font-black text-slate-900">Perfil privado</span>
                  <span className="mt-1 block text-xs font-semibold text-slate-500">Somente seguidores podem visualizar detalhes e interagir com você.</span>
                </label>
              </div>
            </div>
          </div>
          {saved ? <p className="mt-4 rounded-card bg-emerald-50 p-3 text-sm font-bold text-emerald-700">Perfil atualizado.</p> : null}
          <button type="button" className="ce-primary-button mt-5" onClick={handleSave}>Salvar alteracoes</button>
        </form>
      </section>
    </main>
  );
}
