import {
  executarComCompensacao,
  type EtapaCompensacao,
} from "@/shared/lib/compensacao";
import type { ResultadoMutacaoVinculoDto } from "./dtos";

type CodigoErroVinculo = Extract<ResultadoMutacaoVinculoDto, { success: false }>["code"];

export class ErroVinculo extends Error {
  constructor(
    mensagem: string,
    readonly codigo: CodigoErroVinculo = "RECUSADA",
    causa?: unknown,
  ) {
    super(mensagem, { cause: causa });
  }
}

export async function executarComCompensacaoDeVinculos(
  etapas: EtapaCompensacao[],
): Promise<void> {
  let compensacaoFalhou = false;
  try {
    await executarComCompensacao(etapas.map((etapa) => ({
      executar: etapa.executar,
      desfazer: async () => {
        try {
          await etapa.desfazer();
        } catch (erro) {
          compensacaoFalhou = true;
          throw erro;
        }
      },
    })));
  } catch (erro) {
    if (!compensacaoFalhou) throw erro;
    throw new ErroVinculo(
      "A operação ficou incompleta. Atualize a tela e revise os vínculos.",
      "OPERACAO_INCOMPLETA",
      erro,
    );
  }
}

export async function resultadoMutacaoVinculo<T>(
  executar: () => Promise<T>,
): Promise<ResultadoMutacaoVinculoDto<T>> {
  try {
    return { success: true, data: await executar() };
  } catch (erro) {
    if (!(erro instanceof ErroVinculo)) throw erro;
    return { success: false, code: erro.codigo, error: erro.message };
  }
}

export async function gravarEConferirVinculos<T>(
  gravar: () => Promise<T>,
  conferir: (gravado: T) => Promise<void>,
  restaurar: (gravado: T) => Promise<void>,
): Promise<T> {
  let gravado: T;
  await executarComCompensacaoDeVinculos([
    {
      executar: async () => { gravado = await gravar(); },
      desfazer: () => restaurar(gravado),
    },
    {
      executar: () => conferir(gravado),
      desfazer: async () => {},
    },
  ]);
  return gravado!;
}
