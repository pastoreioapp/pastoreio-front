"use client";

import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import { SimbolosPaisagem } from "@/ui/components/paisagem/SimbolosPaisagem";

export function PaisagemPublica() {
    const { primary, accent, surface, visitor, common, grey } = useTheme().palette;

    return (
        <Box
            aria-hidden="true"
            sx={{
                position: "absolute",
                inset: 0,
                zIndex: -1,
                overflow: "hidden",
                pointerEvents: "none",
                background: `linear-gradient(${accent.blueDeep}, ${primary.main} 38%, ${primary.light} 78%)`,
            }}
        >
            <svg width="100%" height="100%" viewBox="0 0 1440 900" preserveAspectRatio="none" fill={common.white}>
                <path opacity=".08" d="M0 141Q72 145 134 178T358 217Q184 224 0 179Z" />
                <path opacity=".12" d="M0 182Q110 210 252 232Q92 222 0 203Z" />
                <path opacity=".1" d="M1440 95C1244 108 1282 167 1044 184Q1278 190 1440 141Z" />
                <path opacity=".06" d="M1440 150Q1270 193 1172 199Q1321 202 1440 175Z" />
            </svg>

            {/* O céu ocupa a tela toda; o horizonte mantém as proporções da ilustração. */}
            <Box
                component="svg"
                viewBox="0 0 1440 600"
                sx={{
                    position: "absolute",
                    bottom: 0,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: { xs: "108%", sm: "100%" },
                    maxWidth: "225vh",
                    overflow: "visible",
                }}
            >
                <defs>
                    <linearGradient id="publico-horizonte" x2="0" y2="1">
                        <stop stopColor={surface.brandSoftBlue} stopOpacity="0" />
                        <stop offset=".6" stopColor={surface.brandSoftBlue} />
                    </linearGradient>
                    <radialGradient id="publico-amanhecer">
                        <stop stopColor={visitor.bg} />
                        <stop offset=".36" stopColor={visitor.chip} stopOpacity=".86" />
                        <stop offset="1" stopColor={visitor.chip} stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="publico-colina" x2=".15" y2="1">
                        <stop stopColor={primary.main} />
                        <stop offset="1" stopColor={accent.blueDeep} />
                    </linearGradient>
                    <linearGradient id="publico-pasto" x2="0" y2="1">
                        <stop stopColor={primary.dark} />
                        <stop offset="1" stopColor={grey[600]} />
                    </linearGradient>
                    <SimbolosPaisagem prefixo="publico" />
                </defs>

                <rect x="-1440" y="-160" width="4320" height="760" fill="url(#publico-horizonte)" />
                <ellipse cx="208" cy="292" rx="595" ry="380" fill="url(#publico-amanhecer)" />
                <g fill={common.white}>
                    <circle cx="218" cy="236" r="75" opacity=".17" />
                    <circle cx="218" cy="236" r="52" />
                    <path opacity=".44" d="M-390 184C60 160 43 216 260 227Q54 226-390 184ZM290 173Q342 171 389 153T567 150Q411 176 290 173Z" />
                    <path opacity=".3" d="M945 196Q1055 192 1113 169T1307 155Q1117 201 945 196ZM1186 233Q1370 219 1770 110Q1515 218 1186 233Z" />
                </g>
                <g fill={accent.blue} opacity=".85">
                    <use href="#publico-ave" transform="translate(285 100) rotate(-12)" />
                    <use href="#publico-ave" transform="translate(337 77) scale(.7)" />
                    <use href="#publico-ave" transform="translate(359 114) rotate(12) scale(.5)" />
                </g>

                <path fill={primary.light} opacity=".45" d="M-1440 169H-170C85 166 112 319 413 262S722 382 1038 277S1330 233 1635 184H2880V600H-1440Z" />
                <path fill={primary.light} opacity=".76" d="M-1440 258H-95C223 259 187 398 503 320S913 296 1077 326S1333 245 1630 264H2880V600H-1440Z" />
                <path fill={primary.main} opacity=".76" d="M-1440 335H-70C210 285 516 464 852 384S1220 403 1550 296H2880V600H-1440Z" />

                <g fill={primary.dark}>
                    <use href="#publico-arvore" transform="translate(1090 351) scale(.57)" />
                    <use href="#publico-arvore" transform="translate(1110 348) scale(.78)" />
                    <use href="#publico-arvore" transform="translate(1262 355) scale(.68)" />
                    <use href="#publico-arvore" transform="translate(1291 360) scale(1.17)" />
                    <use href="#publico-arvore" transform="translate(1321 364) scale(.86)" />
                </g>
                <use href="#publico-igreja" transform="translate(1129 348)" />
                <path fill="url(#publico-colina)" d="M-1440 444H-460C-80 372 168 404 489 456S981 342 1158 342S1415 423 1660 376H2880V600H-1440Z" />
                <path fill={surface.brandSoftBlue} opacity=".51" d="M1153 342C1092 363 1305 366 1153 412S968 511 1090 600H1295C993 500 1082 460 1192 412C1335 366 1104 363 1158 342Z" />

                <g fill={accent.blueDeep}>
                    <use href="#publico-arvore" transform="translate(40 389) scale(1.23)" />
                    <use href="#publico-arvore" transform="translate(74 398) scale(.84)" />
                    <use href="#publico-arvore" transform="translate(1380 446) scale(1.36)" />
                    <use href="#publico-arvore" transform="translate(1415 436) scale(.9)" />
                </g>
                <path fill="url(#publico-pasto)" d="M-1440 358H-140Q-5 344 150 396Q329 456 560 510C917 596 1200 406 1530 405H2880V600H-1440Z" />
                <use href="#publico-ovelha" transform="translate(148 429) scale(.96)" />
                <use href="#publico-ovelha" transform="translate(231 458) scale(-.62 .62)" />
                <use href="#publico-ovelha" transform="translate(320 493) scale(-1.2 1.2)" />
                <g fill={primary.light} opacity=".55">
                    <use href="#publico-capim" transform="translate(78 457) scale(.8)" />
                    <use href="#publico-capim" transform="translate(191 489) scale(.5)" />
                    <use href="#publico-capim" transform="translate(397 535) scale(.8)" />
                    <use href="#publico-capim" transform="translate(1254 520) scale(.6)" />
                    <use href="#publico-capim" transform="translate(1333 487)" />
                </g>
            </Box>
        </Box>
    );
}
