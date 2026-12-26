import { Perfil, SECRETARIA_ROLES } from "./types";

export type AppRoutePath =
  | "/dashboard"
  | "/membros"
  | "/organograma"
  | "/encontros"
  | "/multiplicacao"
  | "/secretaria/celulas"
  | "/secretaria/usuarios"
  | "/secretaria/grupos"
  | "/secretaria/trajetoria"
  | "/secretaria/multiplicacoes";

export interface RouteAccessConfig {
  title: string;
  href: AppRoutePath;
  allowedRoles: readonly string[];
}

export const LIDER_AUXILIAR_ROLES = [
  Perfil.LIDER_CELULA,
  Perfil.AUXILIAR_CELULA,
] as const;

export const APP_ROUTE_ACCESS: RouteAccessConfig[] = [
  {
    title: "Central da célula",
    href: "/dashboard",
    allowedRoles: LIDER_AUXILIAR_ROLES,
  },
  {
    title: "Membros",
    href: "/membros",
    allowedRoles: LIDER_AUXILIAR_ROLES,
  },
  {
    title: "Organograma",
    href: "/organograma",
    allowedRoles: LIDER_AUXILIAR_ROLES,
  },
  {
    title: "Encontros",
    href: "/encontros",
    allowedRoles: LIDER_AUXILIAR_ROLES,
  },
  {
    title: "Multiplicação",
    href: "/multiplicacao",
    allowedRoles: LIDER_AUXILIAR_ROLES,
  },
  {
    title: "Células",
    href: "/secretaria/celulas",
    allowedRoles: SECRETARIA_ROLES,
  },
  {
    title: "Gerenciar usuários",
    href: "/secretaria/usuarios",
    allowedRoles: SECRETARIA_ROLES,
  },
  {
    title: "Gerenciar grupos",
    href: "/secretaria/grupos",
    allowedRoles: SECRETARIA_ROLES,
  },
  {
    title: "Gerenciar trajetória",
    href: "/secretaria/trajetoria",
    allowedRoles: SECRETARIA_ROLES,
  },
  {
    title: "Solicitações de multiplicação",
    href: "/secretaria/multiplicacoes",
    allowedRoles: SECRETARIA_ROLES,
  },
];

export function hasRequiredRole(
  userRoles: readonly string[] | undefined,
  allowedRoles: readonly string[] | undefined,
): boolean {
  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }

  if (!userRoles || userRoles.length === 0) {
    return false;
  }

  return allowedRoles.some((role) => userRoles.includes(role));
}

export function getAccessibleRouteConfigs(
  userRoles: readonly string[] | undefined,
): RouteAccessConfig[] {
  return APP_ROUTE_ACCESS.filter((route) =>
    hasRequiredRole(userRoles, route.allowedRoles),
  );
}

export function getRouteConfigByPath(
  pathname: string,
): RouteAccessConfig | undefined {
  return APP_ROUTE_ACCESS.find((route) => route.href === pathname);
}
