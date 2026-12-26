import type { FaseDaEstrutura, PassoDaEstrutura } from "../domain/estrutura-trajetoria";
import type { MembroPasso } from "../domain/trajetoria";
import type { FaseRow, MembroPassoRow, PassoRow } from "./trajetoria.types";

export function rowToFase(row: FaseRow): FaseDaEstrutura {
  return { id: row.id, nome: row.nome, ordem: row.ordem };
}

export function rowToPasso(row: PassoRow): PassoDaEstrutura {
  return { id: row.id, nome: row.nome, ordem: row.ordem, grupoId: row.grupo_id };
}

export function rowToMembroPasso(row: MembroPassoRow, membroId: number): MembroPasso {
  return {
    membroId,
    passoId: row.passo_id,
    status: row.status,
    dataInicio: row.data_inicio,
    dataConclusao: row.data_conclusao,
  };
}
