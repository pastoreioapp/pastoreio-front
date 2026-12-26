import type { ResultadoTrajetoriaDto } from "./dtos";

/** Recusa esperada, cuja mensagem pode ser mostrada a quem fez a operação. */
export class ErroTrajetoria extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroTrajetoria";
    // Necessário para `instanceof` com o target ES5 do projeto.
    Object.setPrototypeOf(this, ErroTrajetoria.prototype);
  }
}

export async function resultadoTrajetoria<T>(
  executar: () => Promise<T>,
): Promise<ResultadoTrajetoriaDto<T>> {
  try {
    return { success: true, data: await executar() };
  } catch (erro) {
    if (!(erro instanceof ErroTrajetoria)) throw erro;
    return { success: false, error: erro.message };
  }
}
