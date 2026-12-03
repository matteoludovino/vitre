import {
  ArrowLeftRight,
  ChartColumn,
  ClipboardList,
  type LucideIcon,
  Package,
  Receipt,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Users,
} from 'lucide-react';
import type { Capability } from '../lib/types';

/** Sidebar sections; the section is also the first step of the breadcrumb. */
export type NavGroup = 'Vendas' | 'Mercadorias' | 'Gestão';

export type NavItem = { to: string; label: string; icon: LucideIcon; group: NavGroup; any: Capability[] };

export const NAV: NavItem[] = [
  { to: '/pdv', label: 'Frente de caixa', icon: ShoppingCart, group: 'Vendas', any: ['pos.sell'] },
  { to: '/vendas', label: 'Vendas e trocas', icon: Receipt, group: 'Vendas', any: ['pos.sell'] },
  { to: '/produtos', label: 'Produtos', icon: Shirt, group: 'Mercadorias', any: ['stock.view', 'catalog.manage'] },
  { to: '/estoque', label: 'Estoque', icon: Package, group: 'Mercadorias', any: ['stock.view'] },
  { to: '/compras', label: 'Compras', icon: ShoppingBag, group: 'Mercadorias', any: ['purchasing.manage', 'stock.receive'] },
  { to: '/transferencias', label: 'Transferências', icon: ArrowLeftRight, group: 'Mercadorias', any: ['stock.transfer'] },
  { to: '/inventario', label: 'Inventário', icon: ClipboardList, group: 'Mercadorias', any: ['stock.count'] },
  { to: '/relatorios', label: 'Relatórios', icon: ChartColumn, group: 'Gestão', any: ['reports.sales'] },
  { to: '/equipe', label: 'Equipe e lojas', icon: Users, group: 'Gestão', any: ['users.manage', 'locations.manage'] },
];

export const navFor = (can: (c: Capability) => boolean) => NAV.filter((item) => item.any.some(can));

/** The items of each section, in order, leaving out sections this person can't use. */
export function groupNav(items: NavItem[]): { group: NavGroup; items: NavItem[] }[] {
  const groups: { group: NavGroup; items: NavItem[] }[] = [];
  for (const item of items) {
    const last = groups.at(-1);
    if (last?.group === item.group) last.items.push(item);
    else groups.push({ group: item.group, items: [item] });
  }
  return groups;
}
