"use client";

import { Box } from "@mui/material";
import { SimbolosPaisagem } from "@/ui/components/paisagem/SimbolosPaisagem";
import { theme } from "@/ui/utils/theme";

type Props = {
    collapsed: boolean;
    duration: number;
};

const LARGURA = 264;
const ALTURA = 460;
// Parte da ilustração que fica abaixo da borda, para sobrar chão quando ela sobe.
const SOBRA = 60;
// Com o menu recolhido, desloca a ilustração para o sol ficar no centro.
const DESLOCAMENTO_RECOLHIDO = -57;
// Em telas altas a paisagem sobe; em telas baixas ela desce para não ficar atrás dos links.
const AJUSTE_VERTICAL = `clamp(-${SOBRA}px, 880px - 100dvh, 240px)`;

export function PaisagemSidebar({ collapsed, duration }: Props) {
    const { primary, accent, surface, visitor, common } = theme.palette;

    return (
        <Box
            aria-hidden="true"
            sx={{
                position: "absolute",
                inset: 0,
                zIndex: -1,
                overflow: "hidden",
                pointerEvents: "none",
                background: `linear-gradient(${accent.navy}, ${accent.blueDeep} 45%, ${primary.main} 75%)`,
            }}
        >
            <Box
                component="svg"
                viewBox={`0 0 ${LARGURA} ${ALTURA}`}
                width={LARGURA}
                height={ALTURA}
                sx={{
                    position: "absolute",
                    left: 0,
                    bottom: -SOBRA,
                    overflow: "visible",
                    transform: `translate(${collapsed ? DESLOCAMENTO_RECOLHIDO : 0}px, ${AJUSTE_VERTICAL})`,
                    transition: theme.transitions.create("transform", { duration }),
                }}
            >
                <defs>
                    <linearGradient id="menu-horizonte" x2="0" y2="1">
                        <stop stopColor={surface.brandSoftBlue} stopOpacity="0" />
                        <stop offset="1" stopColor={surface.brandSoftBlue} stopOpacity=".8" />
                    </linearGradient>
                    <radialGradient id="menu-amanhecer">
                        <stop stopColor={visitor.bg} />
                        <stop offset=".36" stopColor={visitor.chip} stopOpacity=".8" />
                        <stop offset="1" stopColor={visitor.chip} stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="menu-colina" x2=".15" y2="1">
                        <stop stopColor={primary.main} />
                        <stop offset=".4" stopColor={accent.blueDeep} />
                    </linearGradient>
                    <linearGradient id="menu-pasto" x2="0" y2="1">
                        <stop stopColor={accent.blueDeep} />
                        <stop offset=".5" stopColor={accent.navy} />
                    </linearGradient>
                    <SimbolosPaisagem prefixo="menu" />
                </defs>

                <rect y="20" width={LARGURA} height="150" fill="url(#menu-horizonte)" />
                <ellipse cx="97" cy="140" rx="185" ry="95" fill="url(#menu-amanhecer)" />
                <g fill={common.white}>
                    <path opacity=".14" d="M264-22C214-18 220 2 128 10Q206 16 264 4Z" />
                    <path opacity=".1" d="M0 32Q52 38 132 62Q58 60 0 50Z" />
                    <path opacity=".3" d="M264 92Q214 98 176 108Q226 108 264 102Z" />
                    <circle cx="97" cy="132" r="38" opacity=".2" />
                    <circle cx="97" cy="132" r="26" />
                </g>
                <g fill={accent.blueDeep} opacity=".85">
                    <use href="#menu-ave" transform="translate(126 72) rotate(-12) scale(.42)" />
                    <use href="#menu-ave" transform="translate(154 60) scale(.34)" />
                    <use href="#menu-ave" transform="translate(166 80) rotate(12) scale(.24)" />
                </g>

                <path fill={primary.light} opacity=".6" d="M0 136C40 124 74 152 124 150S210 118 264 122V460H0Z" />
                <path fill={primary.main} opacity=".8" d="M0 158C56 146 112 170 168 160S238 150 264 154V460H0Z" />

                <g fill={primary.dark}>
                    <use href="#menu-arvore" transform="translate(160 168) scale(.3)" />
                    <use href="#menu-arvore" transform="translate(169 167) scale(.4)" />
                    <use href="#menu-arvore" transform="translate(231 170) scale(.36)" />
                    <use href="#menu-arvore" transform="translate(242 171) scale(.52)" />
                    <use href="#menu-arvore" transform="translate(254 172) scale(.42)" />
                </g>
                <use href="#menu-igreja" transform="translate(178 168) scale(.42)" />

                <path fill="url(#menu-colina)" d="M0 188C48 164 104 178 168 167S244 168 264 172V460H0Z" />
                <path fill={surface.brandSoftBlue} opacity=".5" d="M187 166C196 172 224 174 212 183S152 192 140 212H166C172 196 214 192 224 183S204 170 192 166Z" />

                <g fill={accent.blueDeep}>
                    <use href="#menu-arvore" transform="translate(10 190) scale(.56)" />
                    <use href="#menu-arvore" transform="translate(24 189) scale(.4)" />
                </g>
                <path fill="url(#menu-pasto)" d="M0 184C60 178 116 198 170 208S240 206 264 200V460H0Z" />
                <use href="#menu-ovelha" transform="translate(40 208) scale(.42)" />
                <use href="#menu-ovelha" transform="translate(76 214) scale(-.27 .27)" />
                <use href="#menu-ovelha" transform="translate(116 224) scale(-.48 .48)" />
                <g fill={primary.light} opacity=".5">
                    <use href="#menu-capim" transform="translate(24 226) scale(.4)" />
                    <use href="#menu-capim" transform="translate(180 226) scale(.4)" />
                    <use href="#menu-capim" transform="translate(236 218) scale(.32)" />
                </g>
            </Box>
        </Box>
    );
}
