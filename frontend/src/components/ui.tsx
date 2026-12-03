import { CircleAlert, CircleCheck, Info, TrendingDown, TrendingUp, TriangleAlert, X } from 'lucide-react';
import { signedPercent } from '../lib/period';
import { type ButtonHTMLAttributes, type ComponentProps, type ReactNode, useEffect, useId, useRef } from 'react';

export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ');

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'soft' | 'danger' | 'ghost';
  busy?: boolean;
};

export function Button({ variant = 'primary', busy, className, children, disabled, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      className={cx(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-primary text-primary-foreground hover:bg-primary-hover',
        variant === 'secondary' && 'border border-border-strong bg-surface text-foreground hover:bg-surface-muted',
        variant === 'soft' && 'bg-primary-soft text-primary-soft-foreground hover:brightness-95 dark:hover:brightness-125',
        variant === 'danger' && 'border border-danger-border bg-surface text-danger hover:bg-danger-soft',
        variant === 'ghost' && 'text-muted hover:bg-surface-muted',
        className,
      )}
    >
      {busy ? 'Aguarde…' : children}
    </button>
  );
}

const control =
  'rounded-lg border border-border-strong bg-surface px-3 py-2.5 text-sm text-foreground shadow-xs transition duration-150 placeholder:text-muted focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20 disabled:bg-surface-muted';

/** A labelled control: the label is tied to the input by id (clickable, read by screen readers). */
export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      {children(id)}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

/** Full width unless the caller sets a width of its own. */
const controlClass = (className?: string, extra?: string) =>
  cx(control, !/(^|\s)w-/.test(className ?? '') && 'w-full', extra, className);

export const Input = ({ className, ...props }: ComponentProps<'input'>) => (
  <input {...props} className={controlClass(className)} />
);
export const Select = ({ className, ...props }: ComponentProps<'select'>) => (
  <select {...props} className={controlClass(className)} />
);
export const Textarea = ({ className, ...props }: ComponentProps<'textarea'>) => (
  <textarea {...props} className={controlClass(className, 'min-h-20')} />
);

/** Native <dialog>: focus trap, Esc to close and a backdrop for free. */
export function Dialog({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // showModal focuses the first control (the close button): move to the one meant to start with.
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className={cx('m-auto w-full rounded-xl border border-border bg-surface p-0 text-foreground shadow-xl backdrop:bg-overlay', wide ? 'max-w-3xl' : 'max-w-lg')}
    >
      {open && (
        <div className="p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="-m-1 rounded-lg p-1.5 text-muted transition hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              aria-label="Fechar"
            >
              <X className="size-4.5" aria-hidden />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

const ALERT_ICON = { error: CircleAlert, warning: TriangleAlert, info: Info, success: CircleCheck };

export function Alert({ tone = 'error', children }: { tone?: 'error' | 'warning' | 'info' | 'success'; children: ReactNode }) {
  const Icon = ALERT_ICON[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cx(
        'flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm',
        tone === 'error' && 'border-danger-border bg-danger-soft text-danger',
        tone === 'warning' && 'border-warning-border bg-warning-soft text-warning',
        tone === 'info' && 'border-info-border bg-info-soft text-info',
        tone === 'success' && 'border-success-border bg-success-soft text-success',
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** A failed request, if any. */
export const ErrorAlert = ({ error }: { error: Error | null | undefined }) => (error ? <Alert>{error.message}</Alert> : null);

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[1.75rem] leading-tight font-bold text-foreground">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx('rounded-xl border border-border bg-surface p-5 shadow-xs', className)}>{children}</div>
);

const BADGE = {
  neutral: 'bg-surface-muted text-foreground',
  primary: 'bg-primary-soft text-primary-soft-foreground',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
};

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: keyof typeof BADGE }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', BADGE[tone])}>
      {children}
    </span>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="py-8 text-center text-sm text-muted">{children}</p>
);

export const Loading = () => <p className="py-8 text-center text-sm text-muted">Carregando…</p>;

/** A plain table: header labels, then rows. Numbers align right (`num` columns). */
export function Table({ head, children, num = [] }: { head: ReactNode[]; children: ReactNode; num?: number[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-surface-muted/60 text-left text-xs font-medium text-muted">
          <tr>
            {head.map((label, i) => (
              <th key={i} className={cx('px-4 py-2.5 whitespace-nowrap', num.includes(i) && 'text-right')}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border [&_td]:px-4 [&_td]:py-3 [&_tr]:transition-colors max-md:[&_td]:whitespace-nowrap [&_td_button]:-my-1.5 [&_td_button]:min-h-8 [&_td_button]:py-1">{children}</tbody>
      </table>
    </div>
  );
}

export function Tabs<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div role="tablist" className="mb-5 flex gap-1 overflow-x-auto border-b border-border [scrollbar-width:none]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={cx(
            '-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition duration-150',
            o.value === value ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * A labelled figure for a summary row. `change` compares it with the previous period; `good` says
 * which direction is good news (fewer returns are).
 */
export function Stat({
  label,
  value,
  hint,
  change,
  good = 'up',
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  change?: number | null;
  good?: 'up' | 'down';
}) {
  const better = change != null && change !== 0 && (change > 0) === (good === 'up');
  const Trend = change == null || change === 0 ? null : change > 0 ? TrendingUp : TrendingDown;
  return (
    <div className="rounded-xl border border-border bg-surface px-5 py-4 shadow-xs">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground tabular-nums">{value}</p>
      {change !== undefined && (
        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs">
          {change === null ? (
            <span className="text-muted">sem base no período anterior</span>
          ) : (
            <>
              <span className={cx('inline-flex items-center gap-1 font-semibold tabular-nums', change === 0 ? 'text-muted' : better ? 'text-success' : 'text-danger')}>
                {Trend && <Trend className="size-3.5" aria-hidden />}
                {signedPercent(change)}
              </span>
              <span className="text-muted">vs. período anterior</span>
            </>
          )}
        </p>
      )}
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export const formData = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Record<string, string>;
