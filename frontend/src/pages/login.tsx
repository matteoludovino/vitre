import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';
import { Alert, Button, Field, formData, Input } from '../components/ui';
import { Logo } from '../components/Logo';
import { api } from '../lib/api';
import type { Me } from '../lib/types';

/** The demo deployment (VITE_DEMO_MODE=true) offers its shared accounts; they mirror demo/seed.py. */
const DEMO = import.meta.env.VITE_DEMO_MODE === 'true';
const DEMO_PASSWORD = 'vitre-demo-2026';
const DEMO_ACCOUNTS = [
  { email: 'marta@vitre.test', name: 'Marta', role: 'Proprietária', sees: 'as duas lojas e o depósito, custos e margem' },
  { email: 'rafael@vitre.test', name: 'Rafael', role: 'Gerente', sees: 'Loja Centro e depósito; aprova descontos e ajustes' },
  { email: 'bia@vitre.test', name: 'Bia', role: 'Caixa', sees: 'a frente de caixa da Loja Centro, sem custos' },
  { email: 'joao@vitre.test', name: 'João', role: 'Estoquista', sees: 'recebimento, transferências e inventário' },
];

function DemoAccounts({ busy, onPick }: { busy: boolean; onPick: (email: string) => void }) {
  return (
    <div className="mt-6 border-t border-border pt-5">
      <p className="text-sm font-medium text-foreground">Demonstração: entre com um clique</p>
      <p className="mt-0.5 text-xs text-muted">
        Loja fictícia, que volta ao estado inicial toda madrugada. Para aprovar um desconto, use o gerente: rafael@vitre.test,
        senha {DEMO_PASSWORD}.
      </p>
      <div className="mt-3 grid gap-2">
        {DEMO_ACCOUNTS.map((a) => (
          <button
            key={a.email}
            type="button"
            disabled={busy}
            onClick={() => onPick(a.email)}
            className="rounded-lg border border-border px-3 py-2 text-left text-sm hover:border-accent hover:bg-primary-soft disabled:opacity-50"
          >
            <span className="font-medium text-foreground">{a.name}</span> <span className="text-muted">· {a.role}</span>
            <span className="block text-xs text-muted">Vê {a.sees}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const client = useQueryClient();
  const login = useMutation({
    mutationFn: (body: Record<string, string>) => api.post<Me>('/auth/login', body),
    onSuccess: (me) => {
      // The answer is who signed in: no second request, and no stale "signed out" in the cache.
      client.setQueryData(['me'], me);
      navigate((location.state as { from?: string } | null)?.from ?? '/', { replace: true });
    },
  });
  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <Logo size="md" className="mb-10 lg:hidden" />
          <h1 className="text-2xl font-bold text-foreground">Entrar</h1>
          <p className="mt-1 text-sm text-muted">Estoque, vendas e caixa da sua loja, num só lugar.</p>
          <div className="mt-8 rounded-xl border border-border bg-surface p-6 shadow-xs">
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                login.mutate(formData(e.currentTarget));
              }}
            >
              <Field label="E-mail">{(id) => <Input id={id} name="email" type="email" autoComplete="email" required />}</Field>
              <Field label="Senha">
                {(id) => <Input id={id} name="password" type="password" autoComplete="current-password" required />}
              </Field>
              {login.error && <Alert>{login.error.message}</Alert>}
              <Button type="submit" className="w-full" busy={login.isPending}>
                Entrar
              </Button>
            </form>
            {DEMO && <DemoAccounts busy={login.isPending} onPick={(email) => login.mutate({ email, password: DEMO_PASSWORD })} />}
          </div>
        </div>
      </div>
      <BrandPanel />
    </main>
  );
}

/** The institutional half of the sign-in page: Midnight in either theme. */
function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-midnight p-12 text-cloud lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between xl:p-16">
      <Logo variant="light" size="md" />
      <div className="relative z-10 max-w-md">
        <p className="font-display text-5xl leading-[1.05] font-bold tracking-[-0.03em]">Do estoque à vitrine.</p>
        <p className="mt-5 text-lg text-midnight-muted">Gestão inteligente para o varejo de moda.</p>
        <div className="mt-10 h-1 w-40 rounded-full bg-accent-blue" />
        <p className="mt-5 text-xs font-medium tracking-[0.18em] text-midnight-muted uppercase">Retail management platform</p>
      </div>
      <BrandGeometry />
    </aside>
  );
}

/** The symbol's geometry, drawn large and faint: thick and thin strokes, and the accent. */
function BrandGeometry() {
  return (
    <svg viewBox="0 0 400 400" className="pointer-events-none absolute top-[6%] -right-6 w-[26rem] text-cloud" aria-hidden>
      <path d="M30 100H112L200 262L282 100H322L200 350Z" fill="currentColor" opacity={0.04} />
      <path d="M30 100H112L200 262L282 100H322L200 350Z" fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={1} />
      <path d="M267 77H307L368 12H328Z" fill="#648CFF" opacity={0.9} />
    </svg>
  );
}
