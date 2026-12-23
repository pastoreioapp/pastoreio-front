"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

type Props = {
    titulo: string;
    descricao?: React.ReactNode;
    /** Ícone exibido acima do título, usado nas telas de aviso e confirmação. */
    icone?: React.ReactNode;
    children: React.ReactNode;
};

export function PainelPublico({ titulo, descricao, icone, children }: Props) {
    return (
        <Stack
            gap={{ xs: 3, sm: 3.5 }}
            sx={{
                "& .MuiButton-root": { textTransform: "none", fontWeight: 600 },
                "& .MuiButton-fullWidth": {
                    minHeight: 52,
                    borderRadius: 3,
                    fontSize: "0.9375rem",
                    "& .MuiButton-startIcon": { mr: 1.25 },
                },
                "& a:not(.MuiButton-root)": {
                    color: "primary.dark",
                    fontWeight: 700,
                    textDecoration: "none",
                    "&:hover": { textDecoration: "underline" },
                },
                "& a:focus-visible, & .Mui-focusVisible": {
                    outline: "2px solid",
                    outlineColor: "primary.dark",
                    outlineOffset: 3,
                },
                "@media (max-height: 640px)": {
                    gap: 2,
                    "& .MuiButton-fullWidth": { minHeight: 48 },
                },
            }}
        >
            <Stack gap={1} textAlign="center">
                {icone && (
                    <Box
                        aria-hidden="true"
                        sx={{
                            alignSelf: "center",
                            display: "grid",
                            placeItems: "center",
                            width: 64,
                            height: 64,
                            mb: 1,
                            borderRadius: "50%",
                            bgcolor: "surface.brandSoftStart",
                            color: "primary.dark",
                        }}
                    >
                        {icone}
                    </Box>
                )}
                <Typography
                    component="h1"
                    variant="h3"
                    sx={{
                        color: "text.strong",
                        fontSize: { xs: "1.5rem", sm: "1.75rem" },
                        lineHeight: 1.25,
                        letterSpacing: "-0.035em",
                    }}
                >
                    {titulo}
                </Typography>
                {descricao && <Typography color="text.secondary">{descricao}</Typography>}
            </Stack>
            {children}
        </Stack>
    );
}
