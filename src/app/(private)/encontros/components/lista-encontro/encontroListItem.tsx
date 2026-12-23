import type { Encontro } from "@/modules/celulas/domain/encontro";
import { Box, ListItemButton, Typography } from "@mui/material";
import { formatarDataCompleta } from "@/ui/utils/datas";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

export function EncontroListItem({
    encontro,
    selected,
    onClick,
}: {
    encontro: Encontro;
    selected: boolean;
    onClick: () => void;
}) {
    const dataFormatada = formatarDataCompleta(encontro.data);

    const numeroParticipantes = encontro.frequencia?.filter(frequencia => frequencia.presente).length;

    return (
        <ListItemButton
            onClick={onClick}
            selected={selected}
            sx={{
                border: `1px solid ${theme.palette.border.main}`,
                bgcolor: selected ? alpha(theme.palette.primary.main, 0.1) : theme.palette.background.paper,
                borderRadius: "7px",
                mb: 1.5,
                py: 1.5,
                px: 2,
                gap: 2,
                width: "100%",
                maxWidth: { xs: "100%", md: "330px" },
                transition: "background-color 0.2s ease-in-out",
                "&:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.06),
                },
                "&.Mui-selected": {
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    "&:hover": {
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                    },
                },
            }}
        >
            <Box flex={1}>
                <Typography fontSize={16} sx={{ mb: 1 }}>Tema: {encontro.tema}</Typography>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Box
                        sx={{
                            bgcolor: theme.palette.primary.main,
                            py: 0.3,
                            px: 1,
                            color: theme.palette.common.white,
                            borderRadius: 1,
                            width: "fit-content",
                        }}
                    >
                        <Typography fontSize={10} fontWeight={600}>
                            {numeroParticipantes} participante{numeroParticipantes === 1 ? "" : "s"}
                        </Typography>
                    </Box>
                    <Typography
                        fontSize={12}
                        fontWeight={600}
                        sx={{ color: theme.palette.text.caption }}
                    >
                        {dataFormatada}
                    </Typography>
                </Box>
            </Box>
        </ListItemButton>
    );
}
