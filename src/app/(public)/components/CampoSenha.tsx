"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Typography from "@mui/material/Typography";
import type { TextFieldProps } from "@mui/material/TextField";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import CustomTextField from "@/ui/components/ui/CustomTextField";

type Props = Omit<TextFieldProps, "type" | "id" | "InputProps"> & {
    id: string;
    rotulo: string;
    /** Conteúdo ao lado do rótulo (ex.: link de recuperação). Fica depois do campo na tabulação. */
    acao?: React.ReactNode;
};

export function CampoSenha({ id, rotulo, acao, ...props }: Props) {
    const [visivel, setVisivel] = useState(false);

    return (
        <Box
            sx={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                alignItems: "center",
                gap: 0.75,
                "& .MuiTextField-root": { gridColumn: "1 / -1" },
            }}
        >
            <Typography component="label" htmlFor={id}>
                {rotulo}
            </Typography>
            <CustomTextField
                {...props}
                id={id}
                required
                fullWidth
                type={visivel ? "text" : "password"}
                InputProps={{
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton
                                aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
                                onClick={() => setVisivel((atual) => !atual)}
                                edge="end"
                                sx={{ color: "primary.dark", width: 44, height: 44 }}
                            >
                                {visivel ? <IconEyeOff size={22} /> : <IconEye size={22} />}
                            </IconButton>
                        </InputAdornment>
                    ),
                }}
            />
            {acao && <Box sx={{ gridRow: 1, gridColumn: 2, fontSize: "0.8125rem" }}>{acao}</Box>}
        </Box>
    );
}
