import { useTheme } from "@/components/theme/ThemeProvider";
import { THEME_META } from "@/lib/themes";
import { UI } from "@/lib/uiStrings";
import type { Theme } from "@/lib/types";

export function Header() {
  const { theme, setTheme } = useTheme();

  const themes: { id: Theme; label: string; color: string }[] = THEME_META;

  return (
    <header className="pt-10 pb-6 px-8 max-w-7xl mx-auto">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-5xl md:text-6xl text-[var(--ink)] tracking-tight leading-none">
            LingMaster
          </h1>
          <p className="font-serif text-[var(--ink-muted)] mt-3 text-lg tracking-wide">
            {UI.app.description}
          </p>
        </div>
        <div className="hidden md:flex items-end pb-1">
          <div className="flex items-center gap-2">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`w-6 h-6 rounded-full border border-[var(--ink-faint)]/30 cursor-pointer transition-all hover:scale-110 ${
                  theme === t.id
                    ? "ring-2 ring-[var(--terracotta)] ring-offset-2 ring-offset-[var(--paper)]"
                    : ""
                }`}
                style={{ background: t.color }}
                title={t.label}
                aria-label={`切换到${t.label}主题`}
                aria-pressed={theme === t.id}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Decorative line */}
      <div className="mt-8 h-px bg-gradient-to-r from-[var(--terracotta)]/30 via-[var(--ink-faint)]/20 to-transparent" />
    </header>
  );
}
