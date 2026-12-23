import { alpha, type Theme } from "@mui/material/styles";
import type { SxProps } from "@mui/system";

export const botaoPrimarioSx: SxProps<Theme> = {
    bgcolor: "primary.main",
    boxShadow: (theme) => `0 4px 12px ${alpha(theme.palette.primary.dark, 0.22)}`,
    "&:hover": { bgcolor: "primary.dark" },
    "&.Mui-disabled": { bgcolor: "primary.main", color: "common.white", opacity: 0.7 },
};

export const formularioSx = {
    "& label": { color: "text.strong", fontWeight: 600 },
    "& .MuiOutlinedInput-root": {
        borderRadius: 3,
        "& input": { py: 1.75, fontSize: "1rem" },
        "& fieldset": { borderColor: "border.slate" },
        "&:hover fieldset": { borderColor: "primary.main" },
        "&:focus-within fieldset": { borderColor: "primary.dark", borderWidth: 2 },
        "&.Mui-error fieldset": { borderColor: "status.danger" },
    },
    "& .MuiFormHelperText-root.Mui-error": { color: "status.danger", mx: 0 },
};
