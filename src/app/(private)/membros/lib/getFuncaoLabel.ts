import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import { theme } from "@/ui/utils/theme";

const FUNCAO_LABELS: Record<PapelCelula, string> = {
    [PapelCelula.LIDER_CELULA]: "Líder de Célula",
    [PapelCelula.AUXILIAR_CELULA]: "Auxiliar",
    [PapelCelula.MEMBRO]: "Membro",
    [PapelCelula.VISITANTE]: "Visitante",
};

const FUNCAO_CORES: Record<PapelCelula, { bgcolor: string; color: string }> = {
    [PapelCelula.LIDER_CELULA]: { bgcolor: theme.palette.primary.main, color: theme.palette.common.white },
    [PapelCelula.AUXILIAR_CELULA]: { bgcolor: theme.palette.primary.main, color: theme.palette.common.white },
    [PapelCelula.MEMBRO]: { bgcolor: theme.palette.surface.sage, color: theme.palette.text.strong },
    [PapelCelula.VISITANTE]: { bgcolor: theme.palette.visitor.chip, color: theme.palette.visitor.text },
};

const CORES_FALLBACK = { bgcolor: theme.palette.surface.sage, color: theme.palette.text.strong } as const;

export function getFuncaoCores(
    funcao: PapelCelula | null | undefined
): { bgcolor: string; color: string } {
    if (!funcao) return CORES_FALLBACK;
    return FUNCAO_CORES[funcao] ?? CORES_FALLBACK;
}

export function getFuncaoLabel(funcao: PapelCelula | null | undefined): string {
    if (!funcao) {
        return "Desconhecido";
    }

    return FUNCAO_LABELS[funcao] ?? "Desconhecido";
}
