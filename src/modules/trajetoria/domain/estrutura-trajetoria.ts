import type { GrupoTrajetoria, Passo } from "./trajetoria";

export type FaseDaEstrutura = Pick<GrupoTrajetoria, "id" | "nome" | "ordem">;

export type PassoDaEstrutura = Pick<Passo, "id" | "nome" | "ordem" | "grupoId">;

export interface FaseComPassos extends FaseDaEstrutura {
  passos: PassoDaEstrutura[];
}

export interface EstruturaTrajetoria {
  fases: FaseComPassos[];
  semFase: PassoDaEstrutura[];
}

function compararPorOrdem(
  a: { id: number; ordem: number | null },
  b: { id: number; ordem: number | null },
): number {
  return (a.ordem ?? 0) - (b.ordem ?? 0) || a.id - b.id;
}

/**
 * Recebe as fases e os passos não excluídos. Passo cuja fase não está na lista
 * fica sem fase, para que uma falha parcial nunca esconda um passo.
 */
export function montarEstruturaTrajetoria(
  fases: readonly FaseDaEstrutura[],
  passos: readonly PassoDaEstrutura[],
): EstruturaTrajetoria {
  const comPassos: FaseComPassos[] = [...fases]
    .sort(compararPorOrdem)
    .map((fase) => ({ ...fase, passos: [] }));
  const porId = new Map(comPassos.map((fase) => [fase.id, fase]));
  const semFase: PassoDaEstrutura[] = [];

  for (const passo of [...passos].sort(compararPorOrdem)) {
    const fase = passo.grupoId == null ? undefined : porId.get(passo.grupoId);
    (fase ? fase.passos : semFase).push(passo);
  }

  return { fases: comPassos, semFase };
}
