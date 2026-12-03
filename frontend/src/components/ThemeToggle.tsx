import { type LucideIcon, Monitor, Moon, Sun } from 'lucide-react';
import { setTheme, type ThemeChoice, useThemeChoice } from '../lib/theme';
import { cx } from './ui';

const OPTIONS: { value: ThemeChoice; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Tema claro', icon: Sun },
  { value: 'dark', label: 'Tema escuro', icon: Moon },
  { value: 'system', label: 'Tema automático (segue o sistema)', icon: Monitor },
];

/** Light, dark or automatic; the choice is remembered on this device. */
export function ThemeToggle({ className }: { className?: string }) {
  const choice = useThemeChoice();
  return (
    <div role="radiogroup" aria-label="Tema" className={cx('inline-flex rounded-lg border border-border bg-surface-muted p-0.5', className)}>
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={choice === value}
          aria-label={label}
          title={label}
          onClick={() => setTheme(value)}
          className={cx(
            'flex size-7 items-center justify-center rounded-md transition focus-visible:outline-2 focus-visible:outline-ring',
            choice === value ? 'bg-surface text-foreground shadow-xs' : 'text-muted hover:text-foreground',
          )}
        >
          <Icon className="size-4 shrink-0" aria-hidden />
        </button>
      ))}
    </div>
  );
}
