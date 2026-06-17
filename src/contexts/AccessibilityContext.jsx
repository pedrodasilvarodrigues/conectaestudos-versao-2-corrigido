import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "conectaestudos-accessibility";

const defaultSettings = {
  fontScale: 100,
  brightness: 100,
  opacity: 100,
  showButton: true
};

const AccessibilityContext = createContext(null);

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getInitialSettings() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export function AccessibilityProvider({ children }) {
  const [settings, setSettings] = useState(getInitialSettings);

  useEffect(() => {
    const normalized = {
      fontScale: clamp(Number(settings.fontScale) || 100, 85, 130),
      brightness: clamp(Number(settings.brightness) || 100, 70, 130),
      opacity: clamp(Number(settings.opacity) || 100, 70, 100),
      showButton: Boolean(settings.showButton)
    };

    document.documentElement.style.setProperty("--ce-font-scale", `${normalized.fontScale}%`);
    document.documentElement.style.setProperty("--ce-brightness", `${normalized.brightness}%`);
    document.documentElement.style.setProperty("--ce-surface-opacity", `${normalized.opacity / 100}`);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Accessibility settings still apply for the current session.
    }
  }, [settings]);

  const value = useMemo(() => {
    const update = (patch) => setSettings((current) => ({ ...current, ...patch }));

    return {
      settings,
      increaseFont: () => update({ fontScale: clamp(settings.fontScale + 5, 85, 130) }),
      decreaseFont: () => update({ fontScale: clamp(settings.fontScale - 5, 85, 130) }),
      setFontScale: (fontScale) => update({ fontScale: clamp(Number(fontScale), 85, 130) }),
      setBrightness: (brightness) => update({ brightness: clamp(Number(brightness), 70, 130) }),
      setOpacity: (opacity) => update({ opacity: clamp(Number(opacity), 70, 100) }),
      setShowButton: (showButton) => update({ showButton }),
      resetAccessibility: () => setSettings(defaultSettings)
    };
  }, [settings]);

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}

export function useAccessibility() {
  return useContext(AccessibilityContext);
}
