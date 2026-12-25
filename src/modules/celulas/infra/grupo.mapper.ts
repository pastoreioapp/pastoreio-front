import { parseTipoGrupo } from "../domain/tipo-grupo";
import type { DadosGrupo, GrupoPersistido, GrupoRow } from "./grupo.types";

export function rowToGrupo(row: GrupoRow): GrupoPersistido {
  const tipo = parseTipoGrupo(row.tipo);
  if (tipo === null) {
    throw new Error(`O grupo ${row.id} tem um tipo inválido. Revise o cadastro.`);
  }

  return {
    id: Number(row.id),
    nome: row.nome,
    grupoPai: row.grupo_pai == null ? null : Number(row.grupo_pai),
    tipo,
    deletado: row.deletado,
    criadoEm: row.criado_em,
    atualizadoEm: row.atualizado_em,
  };
}

export function grupoToPayload(dados: DadosGrupo) {
  return {
    nome: dados.nome,
    tipo: dados.tipo,
    grupo_pai: dados.grupoPai,
  };
}
