import { TipoFrequencia } from "@/modules/frequencias/domain/tipo-frequencia";
import { theme } from "@/ui/utils/theme";

export const TIPO_FREQUENCIA_COR: Record<TipoFrequencia, string> = {
    [TipoFrequencia.CELULA]: theme.palette.primary.main,
    [TipoFrequencia.CURSO]: theme.palette.accent.course,
    [TipoFrequencia.ACOMPANHAMENTO_PASTORAL]: theme.palette.status.successAlt,
};

export function getTipoFrequenciaCor(tipo: string): string {
    return TIPO_FREQUENCIA_COR[tipo as TipoFrequencia] ?? theme.palette.primary.main;
}
