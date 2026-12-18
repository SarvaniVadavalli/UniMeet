import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

const ThemeContext = createContext({
  theme: "light",
  preference: "system",
  setThemePreference: () => {},
  toggleTheme: () => {},
});

const getSavedPreference = () => {
  try {
    const saved = localStorage.getItem("unimeet-theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  return "system";
};

const getSystemTheme = () =>
  window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

export const ThemeProvider = ({ children }) => {
  const [preference, setPreference] = useState(getSavedPreference);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (e) => setSystemTheme(e.matches ? "dark" : "light");
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  const theme = preference === "system" ? systemTheme : preference;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      if (preference === "system") {
        localStorage.removeItem("unimeet-theme");
      } else {
        localStorage.setItem("unimeet-theme", preference);
      }
    } catch {
      // ignore storage errors
    }
  }, [preference, theme]);

  const setThemePreference = useCallback((next) => {
    if (next === "light" || next === "dark" || next === "system") {
      setPreference(next);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setPreference((prev) => {
      const current = prev === "system" ? getSystemTheme() : prev;
      return current === "dark" ? "light" : "dark";
    });
  }, []);

  return (
    <ThemeContext.Provider
      value={{ theme, preference, setThemePreference, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
