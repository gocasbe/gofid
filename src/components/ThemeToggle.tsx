"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getStoredTheme, toggleTheme, type GofidTheme } from "@/lib/theme";

type ThemeToggleProps = {
  compact?: boolean;
  className?: string;
};

export default function ThemeToggle({ compact = false, className = "" }: ThemeToggleProps) {
  const [theme, setTheme] = useState<GofidTheme>("light");

  useEffect(() => {
    setTheme(getStoredTheme());

    const handleThemeChange = (event: Event) => {
      const customEvent = event as CustomEvent<GofidTheme>;
      setTheme(customEvent.detail || getStoredTheme());
    };

    window.addEventListener("gofid-theme-change", handleThemeChange);
    return () => window.removeEventListener("gofid-theme-change", handleThemeChange);
  }, []);

  const isDark = theme === "dark";

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => setTheme(toggleTheme())}
      className={`rounded-full border-black/10 bg-white/80 text-gray-800 hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 ${className}`}
      aria-label={isDark ? "Activer le thème clair" : "Activer le thème sombre"}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      {!compact && <span className="ml-2">{isDark ? "Clair" : "Sombre"}</span>}
    </Button>
  );
}
