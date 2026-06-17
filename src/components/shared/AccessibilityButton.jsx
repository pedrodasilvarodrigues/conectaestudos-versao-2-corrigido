import { Eye, Minus, Moon, Plus, RotateCcw, Settings2, Sun } from "lucide-react";
import { useState } from "react";
import { useAccessibility } from "../../contexts/AccessibilityContext.jsx";
import { useTheme } from "../../contexts/ThemeContext.jsx";

export default function AccessibilityButton() {
  const [open, setOpen] = useState(false);
  const accessibility = useAccessibility();
  const { theme, toggleTheme } = useTheme();

  if (!accessibility?.settings?.showButton) return null;

  const { settings, increaseFont, decreaseFont, setBrightness, setOpacity, resetAccessibility } = accessibility;

  return (
    <div className="fixed bottom-6 right-4 z-[90]">
      {open ? (
        <section className="mb-3 w-[min(92vw,320px)] rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-soft backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-black text-slate-950 dark:text-slate-50">Acessibilidade</p>
              <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">Ajuste leitura, tema e conforto visual.</p>
            </div>
            <button type="button" className="ce-icon-button" onClick={resetAccessibility} title="Restaurar ajustes">
              <RotateCcw size={17} />
            </button>
          </div>

          <div className="mt-4 grid gap-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
              <span className="text-xs font-black text-slate-700 dark:text-slate-200">Tamanho das letras</span>
              <div className="mt-2 flex items-center justify-between gap-3">
                <button type="button" className="ce-secondary-button h-9 px-3" onClick={decreaseFont}><Minus size={16} /> A-</button>
                <strong className="text-sm text-slate-800 dark:text-slate-100">{settings.fontScale}%</strong>
                <button type="button" className="ce-secondary-button h-9 px-3" onClick={increaseFont}><Plus size={16} /> A+</button>
              </div>
            </div>

            <label className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
              <span className="flex items-center gap-2 text-xs font-black text-slate-700 dark:text-slate-200"><Sun size={15} /> Claridade do site</span>
              <input type="range" min="70" max="130" value={settings.brightness} onChange={(event) => setBrightness(event.target.value)} className="mt-3 w-full" />
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{settings.brightness}%</span>
            </label>

            <label className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
              <span className="flex items-center gap-2 text-xs font-black text-slate-700 dark:text-slate-200"><Eye size={15} /> Opacidade das telas</span>
              <input type="range" min="70" max="100" value={settings.opacity} onChange={(event) => setOpacity(event.target.value)} className="mt-3 w-full" />
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{settings.opacity}%</span>
            </label>

            <button type="button" className="ce-secondary-button w-full justify-center" onClick={toggleTheme}>
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
              {theme === "dark" ? "Usar tema claro" : "Usar tema noturno"}
            </button>
          </div>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="grid h-14 w-14 place-items-center rounded-full bg-brand-blue text-white shadow-[0_18px_36px_rgba(37,99,235,.32)] transition hover:scale-105"
        aria-label="Abrir opções de acessibilidade"
      >
        <Settings2 size={24} />
      </button>
    </div>
  );
}
