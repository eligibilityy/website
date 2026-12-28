export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const LIGHT_QUERY = "(prefers-color-scheme: light)";

export const themeScript = `(function(){var t=null;try{t=localStorage.getItem("${STORAGE_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("${LIGHT_QUERY}").matches?"light":"dark";document.documentElement.classList.toggle("dark",t==="dark")})()`;

const listeners = new Set<() => void>();

function readSaved(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.themeSwap = "";
  root.classList.toggle("dark", theme === "dark");
  void getComputedStyle(document.body).color;
  delete root.dataset.themeSwap;
  listeners.forEach((listener) => listener());
}

export function getTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function getServerTheme(): Theme {
  return "dark";
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
  }
  applyTheme(theme);
}

export function subscribeToTheme(onChange: () => void) {
  const system = matchMedia(LIGHT_QUERY);
  const sync = () => {
    const next = readSaved() ?? (system.matches ? "light" : "dark");
    if (next !== getTheme()) applyTheme(next);
  };
  listeners.add(onChange);
  system.addEventListener("change", sync);
  window.addEventListener("storage", sync);
  return () => {
    listeners.delete(onChange);
    system.removeEventListener("change", sync);
    window.removeEventListener("storage", sync);
  };
}
