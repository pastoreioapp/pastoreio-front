import type { TrajetoriaRepository } from "../infra/trajetoria.repository";
import { carregarTrajetoriaAtiva } from "./carregar-trajetoria";
import type { AlteracoesTrajetoriaDto, TrajetoriaDoMembroDto } from "./dtos";
import { toTrajetoriaDoMembroDto } from "./mapper";

export class TrajetoriaService {
  constructor(private readonly repo: TrajetoriaRepository) {}

  async getTrajetoriaDoMembro(membroId: number): Promise<TrajetoriaDoMembroDto | null> {
    const trajetoria = await carregarTrajetoriaAtiva(this.repo);
    if (!trajetoria) return null;

    const passosDoMembro = await this.repo.findPassosDoMembro(membroId);

    return toTrajetoriaDoMembroDto(trajetoria, trajetoria.estrutura, passosDoMembro);
  }

  async getAtiva(): Promise<TrajetoriaDoMembroDto | null> {
    const trajetoria = await carregarTrajetoriaAtiva(this.repo);
    if (!trajetoria) return null;

    return toTrajetoriaDoMembroDto(trajetoria, trajetoria.estrutura, []);
  }

  /**
   * Altera só as conclusões informadas. Ids que não são passos ativos são
   * descartados, e um passo já concluído mantém a data original.
   */
  async registrarAlteracoes(
    membroId: number,
    alteracoes: AlteracoesTrajetoriaDto,
  ): Promise<void> {
    if (alteracoes.marcados.length === 0 && alteracoes.desmarcados.length === 0) {
      return;
    }

    const trajetoria = await carregarTrajetoriaAtiva(this.repo);
    if (!trajetoria) return;

    const { fases, semFase } = trajetoria.estrutura;
    const ativos = new Set(
      fases
        .flatMap((fase) => fase.passos)
        .concat(semFase)
        .map((passo) => passo.id),
    );
    const filtrarAtivos = (ids: number[]) =>
      Array.from(new Set(ids)).filter((id) => ativos.has(id));

    const marcados = filtrarAtivos(alteracoes.marcados);
    const desmarcados = filtrarAtivos(alteracoes.desmarcados);

    if (marcados.length > 0) {
      const atuais = await this.repo.findPassosDoMembro(membroId);
      const concluidos = new Set(
        atuais
          .filter((passo) => passo.dataConclusao != null)
          .map((passo) => passo.passoId),
      );

      await this.repo.insertPassosConcluidos(
        membroId,
        marcados.filter((id) => !concluidos.has(id)),
      );
    }

    await this.repo.deletePassos(membroId, desmarcados);
  }
}
