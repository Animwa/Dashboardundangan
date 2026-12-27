import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
  variant?: 'icon' | 'sidebar';
}

export default function ThemeToggle({
  theme,
  onToggle,
  variant = 'icon',
}: ThemeToggleProps) {
  const isDark = theme === 'dark';

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label={isDark ? 'Ganti ke tema terang lembut' : 'Ganti ke tema gelap lembut'}
        className="w-full inline-flex items-center justify-center gap-2 min-h-[38px] px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/70 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
      >
        {isDark ? <Sun className="w-3.5 h-3.5 text-[#D4B36A]" /> : <Moon className="w-3.5 h-3.5 text-[#D4B36A]" />}
        <span>{isDark ? 'Tema Terang' : 'Tema Gelap'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Ganti ke tema terang lembut' : 'Ganti ke tema gelap lembut'}
      title={isDark ? 'Tema terang' : 'Tema gelap'}
      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
    >
      {isDark ? <Sun className="w-4 h-4 text-[#D4B36A]" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}
