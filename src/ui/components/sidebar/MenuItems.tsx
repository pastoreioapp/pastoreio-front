import {
  IconLayoutDashboard,
  IconUsers,
  IconSitemap,
  IconCalendarEvent,
  IconTrendingUp,
  IconUsersGroup,
  IconHierarchy,
  IconGitPullRequest,
  IconUserCog,
  IconRoute,
} from "@tabler/icons-react";
import {
  APP_ROUTE_ACCESS,
  hasRequiredRole,
  type AppRoutePath,
  type RouteAccessConfig,
} from "@/modules/controleacesso/domain/navigation";
import type { ElementType } from "react";

type MenuIconType = ElementType<{
  size?: string | number;
  stroke?: string | number;
  variant?: string;
}>;

interface BaseMenuItem extends RouteAccessConfig {
  id: string;
  icon: MenuIconType;
}

export interface MenuItemType extends BaseMenuItem {
  /** Título da rota, exibido no Header. Pode diferir do `title`, que é o nome no menu. */
  headerTitle: string;
  description: string;
}

export interface MenuSectionType {
  title: string;
  items: MenuItemType[];
}

const MENU_ITEM_ICONS: Record<AppRoutePath, MenuIconType> = {
  "/dashboard": IconLayoutDashboard,
  "/membros": IconUsers,
  "/organograma": IconSitemap,
  "/encontros": IconCalendarEvent,
  "/multiplicacao": IconTrendingUp,
  "/secretaria/celulas": IconUsersGroup,
  "/secretaria/usuarios": IconUserCog,
  "/secretaria/grupos": IconHierarchy,
  "/secretaria/trajetoria": IconRoute,
  "/secretaria/multiplicacoes": IconGitPullRequest,
};

const MENU_SECTIONS: {
  title: string;
  items: { href: AppRoutePath; label?: string; description: string }[];
}[] = [
  {
    title: "Minha célula",
    items: [
      { href: "/dashboard", label: "Visão geral", description: "Visão geral do rebanho" },
      { href: "/membros", description: "Acompanhe as pessoas da sua célula" },
      { href: "/encontros", description: "Registre encontros e frequências" },
      { href: "/organograma", description: "Veja a estrutura da sua célula" },
      { href: "/multiplicacao", description: "Planeje a formação de novas células" },
    ],
  },
  {
    title: "Secretaria",
    items: [
      { href: "/secretaria/celulas", label: "Gerenciar células", description: "Consulte e cadastre células" },
      { href: "/secretaria/usuarios", label: "Gerenciar usuários", description: "Contas, papéis e acesso ao sistema" },
      { href: "/secretaria/grupos", label: "Gerenciar grupos", description: "Estrutura hierárquica e organograma" },
      { href: "/secretaria/trajetoria", label: "Gerenciar trajetória", description: "Fases e passos da trajetória da igreja" },
      { href: "/secretaria/multiplicacoes", label: "Solicitações", description: "Aprove ou rejeite multiplicações" },
    ],
  },
];

const Menuitems: BaseMenuItem[] = APP_ROUTE_ACCESS.map((route) => ({
  id: route.href,
  title: route.title,
  href: route.href,
  allowedRoles: route.allowedRoles,
  icon: MENU_ITEM_ICONS[route.href],
}));

function getAccessibleMenuItems(
  userRoles: readonly string[] | undefined,
): BaseMenuItem[] {
  return Menuitems.filter((item) =>
    hasRequiredRole(userRoles, item.allowedRoles),
  );
}

export function getAccessibleMenuSections(
  userRoles: readonly string[] | undefined,
): MenuSectionType[] {
  const byPath = new Map(
    getAccessibleMenuItems(userRoles).map((item) => [item.href, item]),
  );

  return MENU_SECTIONS.map(({ title, items }) => ({
    title,
    items: items.flatMap(({ href, label, description }) => {
      const item = byPath.get(href);
      return item
        ? [{ ...item, title: label ?? item.title, headerTitle: item.title, description }]
        : [];
    }),
  })).filter((section) => section.items.length > 0);
}

/** Item do menu correspondente à rota atual. */
export function getCurrentPage(
  pathname: string,
  userRoles: readonly string[] | undefined,
): MenuItemType | undefined {
  return getAccessibleMenuSections(userRoles)
    .flatMap(({ items }) => items)
    .find(({ href }) => pathname === href || pathname.startsWith(`${href}/`));
}
