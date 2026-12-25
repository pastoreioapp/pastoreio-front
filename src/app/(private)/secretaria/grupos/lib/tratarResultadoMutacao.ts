import { enqueueSnackbar } from "notistack";
import type { ResultadoMutacaoVinculoDto } from "@/modules/celulas/application/dtos";

type Opcoes = {
  mensagemSucesso?: string;
  recarregar: () => void;
};

export function tratarResultadoMutacaoVinculo<T>(
  resultado: ResultadoMutacaoVinculoDto<T>,
  { mensagemSucesso, recarregar }: Opcoes,
): resultado is { success: true; data: T } {
  if (resultado.success) {
    if (mensagemSucesso) {
      enqueueSnackbar(mensagemSucesso, {
        variant: "success",
        autoHideDuration: 2000,
      });
    }
    recarregar();
    return true;
  }

  enqueueSnackbar(resultado.error, {
    variant: resultado.code === "OPERACAO_INCOMPLETA" ? "warning" : "error",
    autoHideDuration: 4000,
  });
  if (resultado.code === "OPERACAO_INCOMPLETA") {
    recarregar();
  }
  return false;
}