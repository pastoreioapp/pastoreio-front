import type { SxProps, Theme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

export const BRAND = theme.palette.primary.main;
export const BRAND_HOVER = theme.palette.primary.dark;
export const BRAND_LIGHT = theme.palette.primary.light;

export const SUCCESS = theme.palette.status.successMuted;
export const WARNING = theme.palette.status.warningMuted;
export const DANGER = theme.palette.status.dangerMuted;

export const FOCUS_OUTLINE: SxProps<Theme> = {
    "&:focus-visible": {
        outline: `2px solid ${BRAND}`,
        outlineOffset: "2px",
    },
};

export const CARD_STYLE: SxProps<Theme> = {
    bgcolor: theme.palette.background.paper,
    border: `1px solid ${alpha(theme.palette.border.card, 0.25)}`,
    borderRadius: 3,
    p: { xs: 2.5, md: 3.5 },
    boxShadow: `0 1px 3px ${alpha(theme.palette.common.black, 0.04)}, 0 8px 24px ${alpha(theme.palette.common.black, 0.03)}`,
};
