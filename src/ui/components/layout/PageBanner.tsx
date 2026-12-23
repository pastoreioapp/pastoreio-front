"use client";

import { Box, Typography } from "@mui/material";
import { SimbolosPaisagem } from "@/ui/components/paisagem/SimbolosPaisagem";
import { theme } from "@/ui/utils/theme";

type Props = {
    titulo: string;
    descricao: string;
};

function PaisagemBanner() {
    const { primary, accent, surface, visitor, common } = theme.palette;

    return (
        <Box
            component="svg"
            aria-hidden="true"
            viewBox="0 0 620 204"
            sx={{
                position: "absolute",
                right: { xs: -44, sm: 0 },
                bottom: 0,
                height: "100%",
                pointerEvents: "none",
                // Dissolve a ilustração antes de ela chegar no título.
                maskImage: {
                    xs: `linear-gradient(90deg, transparent 35%, ${common.black} 70%)`,
                    sm: `linear-gradient(90deg, transparent, ${common.black} 40%)`,
                },
            }}
        >
            <defs>
                <radialGradient id="banner-amanhecer">
                    <stop stopColor={visitor.bg} />
                    <stop offset=".36" stopColor={visitor.chip} stopOpacity=".8" />
                    <stop offset="1" stopColor={visitor.chip} stopOpacity="0" />
                </radialGradient>
                <linearGradient id="banner-colina" x2="0" y2="1">
                    <stop stopColor={primary.main} />
                    <stop offset="1" stopColor={accent.blueDeep} />
                </linearGradient>
                <linearGradient id="banner-pasto" x2="0" y2="1">
                    <stop stopColor={accent.blueDeep} />
                    <stop offset="1" stopColor={accent.navy} />
                </linearGradient>
                <SimbolosPaisagem prefixo="banner" />
            </defs>

            <ellipse cx="380" cy="92" rx="250" ry="130" fill="url(#banner-amanhecer)" />
            <g fill={common.white}>
                <circle cx="380" cy="92" r="56" opacity=".25" />
                <circle cx="380" cy="92" r="40" />
                <path opacity=".45" d="M620 34Q556 38 500 52Q566 56 620 48Z" />
            </g>
            <g fill={accent.blue} opacity=".85">
                <use href="#banner-ave" transform="translate(262 54) rotate(-12) scale(.6)" />
                <use href="#banner-ave" transform="translate(298 40) scale(.45)" />
                <use href="#banner-ave" transform="translate(314 64) rotate(12) scale(.34)" />
            </g>

            <path fill={primary.light} opacity=".35" d="M0 120C90 84 150 88 250 106S420 84 620 88V204H0Z" />
            <path fill={primary.light} opacity=".6" d="M0 128C110 106 190 122 300 114S450 100 620 104V204H0Z" />

            <g fill={primary.dark}>
                <use href="#banner-arvore" transform="translate(446 110) scale(.32)" />
                <use href="#banner-arvore" transform="translate(458 109) scale(.42)" />
                <use href="#banner-arvore" transform="translate(545 110) scale(.46)" />
                <use href="#banner-arvore" transform="translate(561 112) scale(.66)" />
                <use href="#banner-arvore" transform="translate(577 114) scale(.48)" />
            </g>
            <use href="#banner-igreja" transform="translate(470 109) scale(.6)" />

            <path fill="url(#banner-colina)" d="M120 146C250 112 380 124 470 108S580 110 620 120V204H120Z" />
            <g fill={accent.navy}>
                <use href="#banner-arvore" transform="translate(602 146) scale(.62)" />
                <use href="#banner-arvore" transform="translate(615 146) scale(.44)" />
            </g>
            <path fill="url(#banner-pasto)" d="M440 204C510 150 570 138 620 136V204Z" />
        </Box>
    );
}

export function PageBanner({ titulo, descricao }: Props) {
    return (
        <Box
            sx={{
                position: "relative",
                flexShrink: 0,
                height: { xs: 152, md: 204 },
                px: { xs: 2.5, sm: 3, md: 5 },
                pt: { xs: 2.5, md: 3.5 },
                overflow: "hidden",
                borderRadius: "23px 23px 0 0",
                background: `linear-gradient(90deg, ${theme.palette.surface.brandSoftStart} 45%, ${theme.palette.visitor.bg} 75%, ${theme.palette.visitor.chip})`,
            }}
        >
            <PaisagemBanner />
            <Box sx={{ position: "relative" }}>
                <Typography
                    component="h1"
                    sx={{
                        color: theme.palette.text.strong,
                        fontSize: { xs: "1.375rem", md: "1.75rem" },
                        fontWeight: 700,
                        lineHeight: 1.25,
                        letterSpacing: "-0.035em",
                    }}
                >
                    {titulo}
                </Typography>
                <Typography
                    sx={{
                        mt: 0.5,
                        maxWidth: { xs: 200, sm: "none" },
                        color: "text.secondary",
                        fontSize: { xs: "0.8rem", md: "0.875rem" },
                        lineHeight: 1.4,
                    }}
                >
                    {descricao}
                </Typography>
            </Box>
        </Box>
    );
}
