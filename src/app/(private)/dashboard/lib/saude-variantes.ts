import type { SaudeCelulaResult } from "@/modules/celulas/application/saude-dtos";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

export type SaudeVariante = "boa" | "media" | "ruim";

export interface SaudeVarianteTokens {
    variante: SaudeVariante;
    background: string;
    chipBg: string;
    versiculoColor: string;
    divisorColor: string;
    linkColor: string;
    icone: {
        src: string;
        alt: string;
    };
}

// Mapeia as 4 classes do domínio (florescendo/saudavel/atencao/critica) para
// as 3 variantes visuais definidas no design (boa/media/ruim).
export function variantePorClasse(classe: SaudeCelulaResult["classe"]): SaudeVariante {
    if (classe === "florescendo" || classe === "saudavel") return "boa";
    if (classe === "atencao") return "media";
    return "ruim";
}

// Tokens extraídos do Figma (Pastore.io) — frames:
//  - boa:    node 2342:3020
//  - media:  node 1472:3138
//  - ruim:   node 1472:3121
export const SAUDE_VARIANTES: Record<SaudeVariante, SaudeVarianteTokens> = {
    boa: {
        variante: "boa",
        background: `linear-gradient(180deg, ${theme.palette.success.main} 0%, ${theme.palette.status.successMuted} 100%)`,
        chipBg: alpha(theme.palette.common.white, 0.2),
        versiculoColor: theme.palette.saude.boaTexto,
        divisorColor: alpha(theme.palette.common.white, 0.3),
        linkColor: theme.palette.common.white,
        icone: {
            src: "/images/icons/saude-boa.svg",
            alt: "Broto crescendo, indicando célula saudável",
        },
    },
    media: {
        variante: "media",
        background: `linear-gradient(180deg, ${theme.palette.saude.mediaInicio} 0%, ${theme.palette.saude.mediaFim} 100%)`,
        chipBg: alpha(theme.palette.common.white, 0.22),
        versiculoColor: theme.palette.saude.mediaTexto,
        divisorColor: alpha(theme.palette.common.white, 0.32),
        linkColor: theme.palette.common.white,
        icone: {
            src: "/images/icons/saude-media.svg",
            alt: "Sol entre nuvens, indicando célula em atenção",
        },
    },
    ruim: {
        variante: "ruim",
        background: `linear-gradient(180deg, ${theme.palette.status.dangerSoft} 0%, ${theme.palette.status.dangerDarker} 100%)`,
        chipBg: alpha(theme.palette.common.white, 0.22),
        versiculoColor: theme.palette.saude.ruimTexto,
        divisorColor: alpha(theme.palette.common.white, 0.32),
        linkColor: theme.palette.common.white,
        icone: {
            src: "/images/icons/saude-ruim.svg",
            alt: "Tempestade com raio e chuva, indicando célula em estado crítico",
        },
    },
};
