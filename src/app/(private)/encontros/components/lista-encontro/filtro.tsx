"use client";

import { Search } from "@mui/icons-material";
import { Box, IconButton, InputAdornment, List, TextField, Typography } from "@mui/material";
import { IconPlus } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import type { Encontro } from "@/modules/celulas/domain/encontro";
import { EncontroListItem } from "./encontroListItem";
import { theme } from "@/ui/utils/theme";

export function Filtro({
    data,
    onSelect,
    encontroSelecionado,
    onRegistrar,
}: {
    data: Encontro[];
    onSelect: (encontro: Encontro) => void;
    encontroSelecionado: Encontro | null;
    onRegistrar: () => void;
}) {
    const [search, setSearch] = useState("");

    const filtered = useMemo(
        () =>
            data.filter((encontro) =>
                encontro.tema.toLowerCase().includes(search.toLowerCase())
            ),
        [data, search]
    );

    const hasFilter = search.length > 0;
    const countLabel = hasFilter
        ? `${filtered.length} de ${data.length} encontros`
        : `${data.length} encontros`;

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
            }}
        >
            <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <TextField
                    aria-label="Pesquisar encontros"
                    variant="outlined"
                    placeholder="Pesquisar encontros"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{
                        flex: 1,
                        height: "40px",
                        "& .MuiOutlinedInput-root": {
                            height: "40px",
                            backgroundColor: theme.palette.surface.input,
                            borderRadius: 2,
                            "& fieldset": {
                                borderColor: theme.palette.border.input,
                            },
                            "&:hover fieldset": {
                                borderColor: theme.palette.border.hover,
                            },
                            "&.Mui-focused fieldset": {
                                borderColor: theme.palette.primary.main,
                            },
                            "& .MuiInputBase-input::placeholder": {
                                color: theme.palette.text.placeholder,
                                opacity: 1,
                                fontSize: ".9rem",
                            },
                        },
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search
                                    sx={{
                                        width: 24,
                                        height: 24,
                                        color: theme.palette.text.placeholder,
                                    }}
                                />
                            </InputAdornment>
                        ),
                    }}
                />
                <IconButton
                    onClick={onRegistrar}
                    sx={{
                        width: 40,
                        height: 40,
                        bgcolor: theme.palette.primary.main,
                        color: theme.palette.common.white,
                        borderRadius: 2,
                        "&:hover": { bgcolor: theme.palette.primary.dark },
                    }}
                >
                    <IconPlus size={20} />
                </IconButton>
            </Box>

            <Typography
                sx={{
                    fontSize: "0.8rem",
                    color: "text.secondary",
                    mt: 1,
                    mb: 0.5,
                }}
            >
                {countLabel}
            </Typography>

            <List
                sx={{
                    paddingTop: 1,
                    maxHeight: "calc(100vh - 240px)",
                    paddingRight: 2,
                    overflowY: "auto",
                    overflowX: "hidden",
                    "&::-webkit-scrollbar": {
                        width: "6px",
                    },
                    "&::-webkit-scrollbar-thumb": {
                        backgroundColor: theme.palette.surface.scrollbar,
                        borderRadius: "10px",
                    },
                    "&::-webkit-scrollbar-track": {
                        backgroundColor: theme.palette.surface.muted,
                    },
                }}
            >
                {filtered.map((encontro) => (
                    <EncontroListItem
                        key={encontro.id}
                        encontro={encontro}
                        selected={encontroSelecionado?.id === encontro.id}
                        onClick={() => onSelect(encontro)}
                    />
                ))}
            </List>
        </Box>
    );
}
