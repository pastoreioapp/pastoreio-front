"use client";

import { Search } from "@mui/icons-material";
import { Box, Button, IconButton, InputAdornment, List, TextField, Typography } from "@mui/material";
import { IconPlus, IconUserPlus } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import type { MembroDaCelulaListItemDto } from "@/modules/celulas/application/dtos";
import { MembroListItem } from "./membroListItem";
import { theme } from "@/ui/utils/theme";

export function Filtro({
    data,
    onSelect,
    membroSelecionado,
    onRegistrar,
    onVincularExistente,
}: {
    data: MembroDaCelulaListItemDto[];
    onSelect: (membro: MembroDaCelulaListItemDto) => void;
    membroSelecionado: MembroDaCelulaListItemDto | null;
    onRegistrar: () => void;
    onVincularExistente?: () => void;
}) {
    const [search, setSearch] = useState("");

    const filtered = useMemo(
        () =>
            data.filter((membro) =>
                (membro.nome ?? "").toLowerCase().includes(search.toLowerCase())
            ),
        [data, search]
    );

    const hasFilter = search.length > 0;
    const countLabel = hasFilter
        ? `${filtered.length} de ${data.length} membros`
        : `${data.length} membros`;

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
                    aria-label="Pesquisar membros"
                    variant="outlined"
                    placeholder="Pesquisar membros"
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
                    aria-label="Cadastrar novo membro"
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

            {onVincularExistente ? (
                <Button
                    variant="outlined"
                    startIcon={<IconUserPlus size={16} />}
                    onClick={onVincularExistente}
                    sx={{
                        mt: 1,
                        textTransform: "none",
                        fontWeight: 600,
                        borderRadius: 2,
                    }}
                >
                    Vincular membro existente
                </Button>
            ) : null}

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
                {filtered.map((membro) => (
                    <MembroListItem
                        key={membro.id}
                        membro={membro}
                        selected={membroSelecionado?.id === membro.id}
                        onClick={() => onSelect(membro)}
                    />
                ))}
            </List>
        </Box>
    );
}
