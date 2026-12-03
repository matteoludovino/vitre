import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, LogOut, Menu, X } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { Logo } from './Logo';
import { groupNav, type NavItem, navFor } from './nav';
import { ThemeToggle } from './ThemeToggle';
import { cx } from './ui';

const iconButton =
  'flex size-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');

/** The store being operated: every screen reads and writes for it. */
function LocationPicker() {
  const { me, location, setLocation } = useSession();
  const id = useId();
  const label = 'block text-xs text-muted';
  return (
    <div className="rounded-lg border border-border px-3 py-2 transition focus-within:border-ring">
      {me.locations.length <= 1 ? (
        <>
          <p className={label}>Unidade</p>
          <p className="truncate text-sm font-medium text-foreground">{location?.name ?? '—'}</p>
        </>
      ) : (
        <>
          <label htmlFor={id} className={label}>
            Unidade
          </label>
          <select
            id={id}
            value={location?.id ?? ''}
            onChange={(e) => setLocation(Number(e.target.value))}
            className="-ml-1 w-[calc(100%+0.25rem)] bg-transparent text-sm font-medium text-foreground focus:outline-none"
          >
            {me.locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </>
      )}
    </div>
  );
}

/** Logo, store, sections and the signed-in person: the desktop sidebar and the phone drawer. */
function SidebarBody({ items, onSignOut, action }: { items: NavItem[]; onSignOut: () => void; action?: ReactNode }) {
  const { me } = useSession();
  return (
    <>
      <div className="flex h-10 items-center justify-between pl-2">
        <Logo />
        {action}
      </div>
      <div className="mt-5">
        <LocationPicker />
      </div>
      <nav aria-label="Navegação principal" className="mt-5 flex flex-1 flex-col gap-5 overflow-y-auto">
        {groupNav(items).map(({ group, items: groupItems }) => (
          <div key={group}>
            <p className="px-3 pb-1.5 text-[0.6875rem] font-semibold tracking-[0.08em] text-muted uppercase">{group}</p>
            <ul className="flex flex-col gap-0.5">
              {groupItems.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      cx(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-ring',
                        isActive ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted hover:bg-surface-muted hover:text-foreground',
                      )
                    }
                  >
                    <Icon className="size-4.5 shrink-0" aria-hidden />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary-soft-foreground"
          aria-hidden
        >
          {initials(me.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{me.name}</p>
          <p className="truncate text-xs text-muted">{me.role_label}</p>
        </div>
        <button type="button" onClick={onSignOut} className={iconButton} aria-label="Sair" title="Sair">
          <LogOut className="size-4.5" aria-hidden />
        </button>
      </div>
    </>
  );
}

/**
 * The phone menu: the sidebar sliding in from the left. A native <dialog> gives focus trapping,
 * Esc and a backdrop; a tap on the backdrop or following a link closes it.
 */
function MobileDrawer({
  open,
  onDismiss,
  onNavigate,
  items,
  onSignOut,
}: {
  open: boolean;
  /** Esc, the close button or the backdrop: focus goes back to the menu button. */
  onDismiss: () => void;
  /** A link was followed. */
  onNavigate: () => void;
  items: NavItem[];
  onSignOut: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useEffect(() => onNavigate(), [pathname, onNavigate]);
  return (
    <dialog
      ref={ref}
      id="mobile-menu"
      aria-label="Menu"
      onClose={onDismiss}
      onClick={(e) => e.target === e.currentTarget && onDismiss()}
      className="drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[248px] max-w-[85vw] border-r border-border bg-surface p-0 text-foreground backdrop:bg-overlay md:hidden"
    >
      <div className="flex h-full flex-col px-4 py-4">
        <SidebarBody
          items={items}
          onSignOut={onSignOut}
          action={
            <button type="button" onClick={onDismiss} aria-label="Fechar menu" className={iconButton}>
              <X className="size-5" aria-hidden />
            </button>
          }
        />
      </div>
    </dialog>
  );
}

export function Layout() {
  const { can } = useSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const items = navFor(can);
  const current = items.find((i) => pathname.startsWith(i.to));
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const dismissMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);
  const client = useQueryClient();
  const signOut = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSettled: () => {
      client.clear();
      navigate('/entrar', { replace: true });
    },
  });
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-border bg-surface px-4 py-4 md:flex print:hidden">
        <SidebarBody items={items} onSignOut={() => signOut.mutate()} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur md:px-8 print:hidden">
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className={cx(iconButton, '-ml-1 md:hidden')}
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <Logo size="sm" className="md:hidden" />
          {current && (
            <nav aria-label="Você está em" className="hidden min-w-0 md:block">
              <ol className="flex items-center gap-1.5 text-sm">
                <li className="text-muted">{current.group}</li>
                <li aria-hidden>
                  <ChevronRight className="size-3.5 text-subtle" />
                </li>
                <li className="truncate font-medium text-foreground" aria-current="page">
                  {current.label}
                </li>
              </ol>
            </nav>
          )}
          <ThemeToggle className="ml-auto" />
        </header>
        <MobileDrawer open={menuOpen} onDismiss={dismissMenu} onNavigate={closeMenu} items={items} onSignOut={() => signOut.mutate()} />
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/** The landing page: the first screen this person may use. */
export function Home() {
  const { can } = useSession();
  // Owners and managers start at the numbers; everyone else at their first tool (the till, stock).
  const first = can('reports.sales') ? { to: '/relatorios' } : navFor(can)[0];
  return first ? <Navigate to={first.to} /> : <p className="text-sm text-muted">Nenhuma área disponível para o seu perfil.</p>;
}
