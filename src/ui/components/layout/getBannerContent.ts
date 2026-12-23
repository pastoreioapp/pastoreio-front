import type { MenuItemType } from "@/ui/components/sidebar/MenuItems";

function getSaudacao(): string {
  const hora = new Date().getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

function getDataExtenso(): string {
  return new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Textos do banner da página. O dashboard troca os textos do menu por uma saudação. */
export function getBannerContent(
  page: MenuItemType,
  nome: string | undefined,
): { titulo: string; descricao: string } {
  if (page.href === "/dashboard") {
    return {
      titulo: nome ? `${getSaudacao()}, ${nome}` : getSaudacao(),
      descricao: `Panorama da sua célula hoje, ${getDataExtenso()}.`,
    };
  }

  return { titulo: page.title, descricao: page.description };
}
