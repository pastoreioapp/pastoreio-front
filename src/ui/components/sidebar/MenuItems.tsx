import {
  IconLayoutDashboard,
  IconUsers,
  IconSitemap,
  IconCalendarEvent,
  IconTrendingUp,
  IconUsersGroup,
} from "@tabler/icons-react";
import {
  APP_ROUTE_ACCESS,
  AppRoutePath,
  hasRequiredRole,
  type RouteAccessConfig,
} from "@/modules/controleacesso/domain/navigation";
import React from "react";

type MenuIconType = React.ElementType<{
  size?: string | number;
  stroke?: string | number;
  variant?: string;
}>;

export interface MenuItemType extends RouteAccessConfig {
  id: string;
  icon: MenuIconType;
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
  "/celulas": IconUsersGroup,
};

const MENU_SECTIONS: { title: string; hrefs: AppRoutePath[] }[] = [
  {
    title: "Células",
    hrefs: ["/dashboard","/membros", "/encontros", "/organograma", "/multiplicacao"],
  },
  {
    title: "Secretaria",
    hrefs: [ "/celulas"]
  },
];

export const Menuitems: MenuItemType[] = APP_ROUTE_ACCESS.map((route) => ({
  id: route.href,
  title: route.title,
  href: route.href,
  allowedRoles: route.allowedRoles,
  icon: MENU_ITEM_ICONS[route.href],
}));

export function getAccessibleMenuItems(
  userRoles: readonly string[] | undefined,
): MenuItemType[] {
  return Menuitems.filter((item) =>
    hasRequiredRole(userRoles, item.allowedRoles),
  );
}

export function getAccessibleMenuSections(
  userRoles: readonly string[] | undefined,
): MenuSectionType[] {
  const accessibleItems = getAccessibleMenuItems(userRoles);

  return MENU_SECTIONS.map((section) => ({
    title: section.title,
    items: accessibleItems.filter((item) => section.hrefs.includes(item.href)),
  })).filter((section) => section.items.length > 0);
}

export function getAccessibleMenuItemByPath(
  pathname: string,
  userRoles: readonly string[] | undefined,
): MenuItemType | undefined {
  return getAccessibleMenuItems(userRoles).find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}
