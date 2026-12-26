import { enqueueSnackbar } from "notistack";
import type { ResultadoTrajetoriaDto } from "@/modules/trajetoria/application/dtos";

/** Mostra o resultado. A recarga fica com quem chamou, pois ocorre em qualquer caso. */
export function tratarResultadoMutacaoTrajetoria<T>(
  resultado: ResultadoTrajetoriaDto<T>,
  mensagemSucesso: string,
): resultado is { success: true; data: T } {
  if (resultado.success) {
    enqueueSnackbar(mensagemSucesso, {
      variant: "success",
      autoHideDuration: 2000,
    });
    return true;
  }

  enqueueSnackbar(resultado.error, {
    variant: "error",
    autoHideDuration: 4000,
  });
  return false;
}
