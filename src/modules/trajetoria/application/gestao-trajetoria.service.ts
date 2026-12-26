import type {
  FaseComPassos,
  PassoDaEstrutura,
} from "../domain/estrutura-trajetoria";
import type { TrajetoriaRepository } from "../infra/trajetoria.repository";
import {
  carregarTrajetoriaAtiva,
  type TrajetoriaCarregada,
} from "./carregar-trajetoria";
import type {
  EstruturaTrajetoriaDto,
  SalvarFaseDto,
  SalvarPassoDto,
} from "./dtos";
import { ErroTrajetoria } from "./erro-trajetoria";
import { toEstruturaTrajetoriaDto } from "./mapper";

interface ItemOrdenado {
  id: number;
  ordem: number | null;
}

function validarNome(nome: unknown): string {
  const limpo = typeof nome === "string" ? nome.trim() : "";
  if (!limpo) throw new ErroTrajetoria("Informe o nome.");
  return limpo;
}

function proximaOrdem(itens: ItemOrdenado[]): number {
  return itens.reduce((maior, item) => Math.max(maior, item.ordem ?? 0), 0) + 1;
}

function excluidoPorOutraPessoa(item: "A fase" | "O passo"): ErroTrajetoria {
  return new ErroTrajetoria(
    `${item} não existe mais ou foi excluído por outra pessoa. Atualize e tente novamente.`,
  );
}

function listaDesatualizada(): ErroTrajetoria {
  return new ErroTrajetoria(
    "A lista foi alterada por outra pessoa. Atualize e tente novamente.",
  );
}

function buscarFase(trajetoria: TrajetoriaCarregada, faseId: number): FaseComPassos {
  const fase = trajetoria.estrutura.fases.find((item) => item.id === faseId);
  if (!fase) throw excluidoPorOutraPessoa("A fase");
  return fase;
}

/** Devolve o passo e a fase em que ele é exibido (`null` = sem fase). */
function buscarPasso(
  trajetoria: TrajetoriaCarregada,
  passoId: number,
): { passo: PassoDaEstrutura; faseId: number | null } {
  const { fases, semFase } = trajetoria.estrutura;
  for (const fase of fases) {
    const passo = fase.passos.find((item) => item.id === passoId);
    if (passo) return { passo, faseId: fase.id };
  }

  const passo = semFase.find((item) => item.id === passoId);
  if (!passo) throw excluidoPorOutraPessoa("O passo");
  return { passo, faseId: null };
}

function passosDoDestino(
  trajetoria: TrajetoriaCarregada,
  faseId: number | null,
): PassoDaEstrutura[] {
  return faseId === null
    ? trajetoria.estrutura.semFase
    : buscarFase(trajetoria, faseId).passos;
}

/** Grava a posição (a partir de 1) só dos itens cuja ordem mudou. */
async function reordenar(
  atuais: ItemOrdenado[],
  ids: number[],
  gravar: (id: number, ordem: number) => Promise<boolean>,
): Promise<void> {
  const porId = new Map(atuais.map((item) => [item.id, item]));
  const mesmaLista =
    Array.isArray(ids) &&
    ids.length === atuais.length &&
    new Set(ids).size === ids.length &&
    ids.every((id) => porId.has(id));
  if (!mesmaLista) throw listaDesatualizada();

  for (let indice = 0; indice < ids.length; indice++) {
    const ordem = indice + 1;
    if (porId.get(ids[indice])!.ordem === ordem) continue;
    if (!(await gravar(ids[indice], ordem))) throw listaDesatualizada();
  }
}

/** Manutenção das fases e dos passos. Não altera as conclusões das pessoas. */
export class GestaoTrajetoriaService {
  constructor(private readonly repo: TrajetoriaRepository) {}

  /** `null` quando não há trajetória ativa. */
  async getEstrutura(): Promise<EstruturaTrajetoriaDto | null> {
    const trajetoria = await carregarTrajetoriaAtiva(this.repo);
    if (!trajetoria) return null;

    return toEstruturaTrajetoriaDto(trajetoria, trajetoria.estrutura);
  }

  async criarFase(dto: SalvarFaseDto, userId: string): Promise<{ id: number }> {
    const nome = validarNome(dto?.nome);
    const trajetoria = await this.exigirTrajetoria();

    const id = await this.repo.insertFase(
      {
        trajetoria_id: trajetoria.id,
        nome,
        ordem: proximaOrdem(trajetoria.estrutura.fases),
      },
      userId,
    );
    return { id };
  }

  async criarPasso(dto: SalvarPassoDto, userId: string): Promise<{ id: number }> {
    const nome = validarNome(dto?.nome);
    const trajetoria = await this.exigirTrajetoria();
    const destino = passosDoDestino(trajetoria, dto.faseId);

    const id = await this.repo.insertPasso(
      {
        trajetoria_id: trajetoria.id,
        grupo_id: dto.faseId,
        nome,
        ordem: proximaOrdem(destino),
      },
      userId,
    );
    return { id };
  }

  async renomearFase(faseId: number, dto: SalvarFaseDto, userId: string): Promise<void> {
    const nome = validarNome(dto?.nome);
    buscarFase(await this.exigirTrajetoria(), faseId);

    const gravou = await this.repo.updateFase(faseId, { nome }, userId);
    if (!gravou) throw excluidoPorOutraPessoa("A fase");
  }

  async editarPasso(passoId: number, dto: SalvarPassoDto, userId: string): Promise<void> {
    const nome = validarNome(dto?.nome);
    const trajetoria = await this.exigirTrajetoria();
    const { faseId: faseAtual } = buscarPasso(trajetoria, passoId);
    const destino = passosDoDestino(trajetoria, dto.faseId);

    const gravou = await this.repo.updatePasso(
      passoId,
      {
        nome,
        grupo_id: dto.faseId,
        ...(dto.faseId !== faseAtual ? { ordem: proximaOrdem(destino) } : {}),
      },
      userId,
    );
    if (!gravou) throw excluidoPorOutraPessoa("O passo");
  }

  async reordenarFases(ids: number[], userId: string): Promise<void> {
    const trajetoria = await this.exigirTrajetoria();

    await reordenar(trajetoria.estrutura.fases, ids, (id, ordem) =>
      this.repo.updateFase(id, { ordem }, userId),
    );
  }

  async reordenarPassos(
    faseId: number | null,
    ids: number[],
    userId: string,
  ): Promise<void> {
    const trajetoria = await this.exigirTrajetoria();

    await reordenar(passosDoDestino(trajetoria, faseId), ids, (id, ordem) =>
      this.repo.updatePasso(id, { ordem }, userId),
    );
  }

  async contarConclusoes(passoId: number): Promise<number> {
    buscarPasso(await this.exigirTrajetoria(), passoId);
    return this.repo.countConclusoes(passoId);
  }

  async excluirPasso(passoId: number, userId: string): Promise<void> {
    buscarPasso(await this.exigirTrajetoria(), passoId);

    const gravou = await this.repo.excluirPasso(passoId, userId);
    if (!gravou) throw excluidoPorOutraPessoa("O passo");
  }

  /**
   * Move os passos para "Sem fase" e só então exclui a fase. Sem compensação:
   * se falhar no meio, nenhum passo some e a exclusão pode ser repetida.
   */
  async excluirFase(faseId: number, userId: string): Promise<void> {
    const trajetoria = await this.exigirTrajetoria();
    const fase = buscarFase(trajetoria, faseId);
    let ordem = proximaOrdem(trajetoria.estrutura.semFase);

    for (const passo of fase.passos) {
      const gravou = await this.repo.updatePasso(
        passo.id,
        { grupo_id: null, ordem: ordem++ },
        userId,
      );
      if (!gravou) throw excluidoPorOutraPessoa("O passo");
    }

    const gravou = await this.repo.excluirFase(faseId, userId);
    if (!gravou) throw excluidoPorOutraPessoa("A fase");
  }

  private async exigirTrajetoria(): Promise<TrajetoriaCarregada> {
    const trajetoria = await carregarTrajetoriaAtiva(this.repo);
    if (!trajetoria) throw new ErroTrajetoria("Não há trajetória ativa.");
    return trajetoria;
  }
}
