"use client";

import { Box } from "@mui/material";
import Image from "next/image";
import { poppins } from "@/ui/utils/fonts";
import { theme } from "@/ui/utils/theme";

type Props = {
    variant?: "brand" | "white";
    /** Tamanho do ícone em px. O nome e o espaçamento acompanham a proporção. */
    size?: number;
    iconOnly?: boolean;
};

const VARIANTS = {
    brand: { icon: "/images/logos/icon.svg", color: theme.palette.primary.main },
    white: { icon: "/images/logos/icon-white.svg", color: theme.palette.common.white },
};

export function Logo({ variant = "brand", size = 40, iconOnly = false }: Props) {
    const { icon, color } = VARIANTS[variant];

    return (
        <Box sx={{ display: "flex", alignItems: "center", gap: `${size * 0.25}px` }}>
            <Image src={icon} alt={iconOnly ? "pastore.io" : ""} width={size} height={size} priority />
            {!iconOnly && (
                <Box
                    component="span"
                    sx={{
                        fontFamily: poppins.style.fontFamily,
                        fontSize: `${(size * 0.6) / 16}rem`,
                        fontWeight: 600,
                        lineHeight: 1,
                        letterSpacing: "-0.02em",
                        whiteSpace: "nowrap",
                        color,
                    }}
                >
                    pastore.io
                </Box>
            )}
        </Box>
    );
}
