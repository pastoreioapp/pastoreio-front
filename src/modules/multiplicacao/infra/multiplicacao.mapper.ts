import { parsePapelCelula } from "@/modules/celulas/domain/papel-celula";
import type {
  MultiplicacaoListItemDto,
  MultiplicacaoMembroListItemDto,
} from "../application/dtos";
import { parseStatusMultiplicacao } from "../domain/status-multiplicacao";
import type { MultiplicacaoMembroRow, MultiplicacaoRow } from "./multiplicacao.types";

export function rowToMultiplicacaoMembroListItemDto(
  row: MultiplicacaoMembroRow,
): MultiplicacaoMembroListItemDto {
  return {
    id: row.id,
    membroId: row.membro_id,
    nome: row.membros?.nome ?? null,
    papelCelula: parsePapelCelula(row.papel_celula),
    liderNovaCelula: row.lider_nova_celula === true,
    observacoes: row.observacoes,
  };
}

export function rowToMultiplicacaoListItemDto(
  row: MultiplicacaoRow,
): MultiplicacaoListItemDto {
  const membros = (row.multiplicacao_membros ?? [])
    .filter((membro) => !membro.deletado)
    .map(rowToMultiplicacaoMembroListItemDto);

  const lideresMarcados = membros.filter((membro) => membro.liderNovaCelula);
  const lideres =
    lideresMarcados.length > 0
      ? lideresMarcados
      : membros.filter((membro) => membro.membroId === row.lider_membro_id);
  const liderMembroIds = lideres.map((membro) => membro.membroId);
  const liderNomes = lideres
    .map((membro) => membro.nome?.trim() ?? "")
    .filter((nome) => nome.length > 0);

  return {
    id: row.id,
    celulaOrigemId: row.celula_origem_id,
    celulaOrigemNome: row.celula_origem?.nome ?? null,
    celulaDestinoId: row.celula_destino_id,
    celulaDestinoNome: row.celula_destino?.nome ?? null,
    nomeCelulaDestino: row.nome_celula_destino ?? row.celula_destino?.nome ?? null,
    liderMembroId: liderMembroIds[0] ?? row.lider_membro_id,
    liderMembroIds,
    liderNome: liderNomes.length > 0 ? liderNomes.join(", ") : null,
    liderNomes,
    dataMultiplicacao: row.data_multiplicacao,
    statusMultiplicacao: parseStatusMultiplicacao(row.status_multiplicacao),
    observacoes: row.observacoes,
    motivoRejeicao: row.motivo_rejeicao ?? null,
    decididoEm: row.decidido_em ?? null,
    decididoPor: row.decidido_por ?? null,
    criadoEm: row.criado_em,
    totalMembros: membros.length,
    membros,
  };
}
