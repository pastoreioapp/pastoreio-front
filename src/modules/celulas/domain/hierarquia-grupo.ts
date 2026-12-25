import type { Grupo } from "./grupo";
import { ROTULO_TIPO_GRUPO, TIPO_GRUPO_SUPERIOR } from "./tipo-grupo";

export interface PosicaoGrupo {
  id?: Grupo["id"];
  tipo: Grupo["tipo"];
  grupoPai: Grupo["grupoPai"];
}

export interface NoGrupo<T> extends Grupo {
  subgrupos: NoGrupo<T>[];
  celulas: T[];
}

export interface EstruturaGrupos<T> {
  sedes: NoGrupo<T>[];
  celulasSemGrupo: T[];
}

export function validarPosicaoGrupo(
  grupos: readonly Grupo[],
  { id, tipo, grupoPai }: PosicaoGrupo,
): void {
  const gruposPorId = new Map(
    grupos.filter((grupo) => !grupo.deletado).map((grupo) => [grupo.id, grupo]),
  );
  const visitados = new Set<number>();
  let superiorId = grupoPai;
  while (superiorId !== null) {
    if (superiorId === id || visitados.has(superiorId)) {
      throw new Error("O grupo superior indicado formaria um ciclo na hierarquia.");
    }

    visitados.add(superiorId);
    superiorId = gruposPorId.get(superiorId)?.grupoPai ?? null;
  }

  const tipoSuperior = TIPO_GRUPO_SUPERIOR[tipo];
  if (tipoSuperior === null) {
    if (grupoPai !== null) throw new Error("Uma Sede não pode ter grupo superior.");
  } else {
    const rotulo = ROTULO_TIPO_GRUPO[tipoSuperior];
    if (grupoPai === null) {
      throw new Error(`Informe um grupo superior do tipo ${rotulo}.`);
    }

    const superior = gruposPorId.get(grupoPai);
    if (!superior) throw new Error("O grupo superior não existe ou foi excluído.");
    if (superior.tipo !== tipoSuperior) {
      throw new Error(`O grupo superior deve ser do tipo ${rotulo}.`);
    }
  }

  const atual = id === undefined ? undefined : gruposPorId.get(id);
  if (
    atual &&
    atual.tipo !== tipo &&
    grupos.some((grupo) => !grupo.deletado && grupo.grupoPai === atual.id)
  ) {
    throw new Error("Um grupo com subgrupos não pode mudar de tipo.");
  }
}

function indexarSubgrupos<T extends Grupo>(grupos: readonly T[]): Map<number, T[]> {
  const subgruposPorPai = new Map<number, T[]>();
  for (const grupo of grupos) {
    if (grupo.deletado || grupo.grupoPai === null) continue;

    const subgrupos = subgruposPorPai.get(grupo.grupoPai);
    if (subgrupos) subgrupos.push(grupo);
    else subgruposPorPai.set(grupo.grupoPai, [grupo]);
  }
  return subgruposPorPai;
}

export function listarDescendentes(grupos: readonly Grupo[], grupoId: number): Grupo[] {
  const subgruposPorPai = indexarSubgrupos(grupos);
  const descendentes: Grupo[] = [];
  const visitados = new Set([grupoId]);

  function adicionarSubgrupos(paiId: number) {
    for (const filho of subgruposPorPai.get(paiId) ?? []) {
      if (visitados.has(filho.id)) continue;
      visitados.add(filho.id);
      descendentes.push(filho);
    }
  }

  adicionarSubgrupos(grupoId);
  for (const grupo of descendentes) adicionarSubgrupos(grupo.id);
  return descendentes;
}

export function montarArvoreGrupos<T extends { grupoId: number | null }>(
  grupos: readonly Grupo[],
  celulas: readonly T[],
): EstruturaGrupos<T> {
  const nosPorId = new Map<number, NoGrupo<T>>();
  for (const grupo of grupos) {
    if (!grupo.deletado) {
      nosPorId.set(grupo.id, { ...grupo, subgrupos: [], celulas: [] });
    }
  }

  const sedes: NoGrupo<T>[] = [];
  const nos = Array.from(nosPorId.values());
  const subgruposPorPai = indexarSubgrupos(nos);
  const visitados = new Set<number>();

  function adicionarRamo(raiz: NoGrupo<T>) {
    sedes.push(raiz);
    visitados.add(raiz.id);
    const fila = [raiz];
    for (const no of fila) {
      for (const filho of subgruposPorPai.get(no.id) ?? []) {
        if (visitados.has(filho.id)) continue;
        visitados.add(filho.id);
        no.subgrupos.push(filho);
        fila.push(filho);
      }
    }
  }

  for (const no of nos) {
    if (no.grupoPai === null || !nosPorId.has(no.grupoPai)) adicionarRamo(no);
  }
  // Dados legados cíclicos não têm raiz; mantenha-os visíveis sem recriar o ciclo.
  for (const no of nos) {
    if (!visitados.has(no.id)) adicionarRamo(no);
  }

  const celulasSemGrupo: T[] = [];
  for (const celula of celulas) {
    const no = celula.grupoId === null ? undefined : nosPorId.get(celula.grupoId);
    if (no) no.celulas.push(celula);
    else celulasSemGrupo.push(celula);
  }

  return { sedes, celulasSemGrupo };
}
