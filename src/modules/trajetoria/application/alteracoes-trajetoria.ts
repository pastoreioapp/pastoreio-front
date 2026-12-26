import type { AlteracoesTrajetoriaDto } from "./dtos";
import { ErroTrajetoria } from "./erro-trajetoria";

function isListaDeIds(valor: unknown): valor is number[] {
  return Array.isArray(valor) && valor.every((id) => Number.isInteger(id));
}

/**
 * Confere o formato recebido da tela. Campo ausente devolve `undefined`:
 * nenhuma conclusão deve mudar. O formato antigo (lista completa de ids) é recusado.
 */
export function validarAlteracoesTrajetoria(
  valor: unknown,
): AlteracoesTrajetoriaDto | undefined {
  if (valor === undefined || valor === null) return undefined;

  const { marcados, desmarcados } = valor as Partial<AlteracoesTrajetoriaDto>;
  if (!isListaDeIds(marcados) || !isListaDeIds(desmarcados)) {
    throw new ErroTrajetoria(
      "A tela está desatualizada. Recarregue a página e salve novamente.",
    );
  }

  return { marcados, desmarcados };
}
