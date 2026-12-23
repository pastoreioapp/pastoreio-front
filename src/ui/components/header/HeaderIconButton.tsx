"use client";

import { IconButton, type IconButtonProps } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = Omit<IconButtonProps, "sx"> & {
    ativo?: boolean;
};

export function HeaderIconButton({ ativo = false, ...props }: Props) {
    const brand = theme.palette.primary.main;

    return (
        <IconButton
            {...props}
            sx={{
                width: { xs: 40, sm: 44 },
                height: { xs: 40, sm: 44 },
                p: 0,
                borderRadius: "12px",
                border: "1px solid",
                borderColor: ativo ? alpha(brand, 0.35) : theme.palette.border.brandSoft,
                color: ativo ? brand : theme.palette.text.nav,
                backgroundColor: ativo ? alpha(brand, 0.06) : theme.palette.background.paper,
                boxShadow: `0 1px 2px ${alpha(theme.palette.shadow, 0.04)}`,
                transition: "background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease",
                "&:hover": {
                    backgroundColor: alpha(brand, 0.06),
                    borderColor: alpha(brand, 0.25),
                    color: brand,
                },
                "&.Mui-focusVisible": {
                    outline: `2px solid ${brand}`,
                    outlineOffset: 2,
                },
            }}
        />
    );
}
