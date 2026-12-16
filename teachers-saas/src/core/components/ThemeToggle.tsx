"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslations } from "@/i18n/use-translations";

type ThemeToggleProps = {
  className?: string;
  compact?: boolean;
  variant?: "default" | "onBlue";
};

export default function ThemeToggle({
  className = "",
  compact = false,
  variant = "default",
}: ThemeToggleProps) {
  const t = useTranslations().theme;
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const root = document.documentElement;
    setIsDark(root.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const nextDark = !root.classList.contains("dark");
    root.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage restrictions
    }
    setIsDark(nextDark);
  }

  const styleClass =
    variant === "onBlue"
      ? "border-white/20 bg-white/15 text-white hover:bg-white/25"
      : "border-hairline-strong bg-card text-ink-2 hover:bg-raised hover:text-ink";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? t.toLight : t.toDark}
      title={isDark ? t.light : t.dark}
      className={`inline-flex items-center justify-center gap-1.5 rounded-control border text-xs font-medium shadow-xs transition-colors duration-150 hover:cursor-pointer ${styleClass} ${
        compact ? "h-9 w-9" : "h-9 px-3"
      } ${className}`.trim()}
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-4 w-4" strokeWidth={1.5} />
        ) : (
          <Moon className="h-4 w-4" strokeWidth={1.5} />
        )
      ) : (
        <Moon className="h-4 w-4" strokeWidth={1.5} />
      )}
    </button>
  );
}
