import type {
  CelulaDetalheDto,
  CelulaListItemDto,
  GrupoListItemDto,
  LiderCelulaDto,
} from "../application/dtos";
import type { Celula } from "../domain/celula";
import type { Grupo } from "../domain/grupo";
import { PapelCelula } from "../domain/papel-celula";
import {
  ativaFromStatus,
  parseStatusCelula,
  StatusCelula,
} from "../domain/status-celula";
import type {
  CelulaInsertPayload,
  CelulaListRow,
  CelulaRow,
  CelulaUpdatePayload,
  GrupoRow,
} from "./celula.types";

function getVinculosAtivos(row: CelulaListRow) {
  return (row.membros_celula ?? []).filter(
    (vinculo) =>
      !vinculo.deletado &&
      vinculo.data_saida == null &&
      vinculo.membros != null &&
      !vinculo.membros.deletado,
  );
}

function statusFromRow(row: { status?: string | null; ativa?: boolean }): StatusCelula {
  return (
    parseStatusCelula(row.status) ??
    (row.ativa === false ? StatusCelula.INATIVA : StatusCelula.ATIVA)
  );
}

function lideresFromVinculos(
  vinculos: ReturnType<typeof getVinculosAtivos>,
): LiderCelulaDto[] {
  return vinculos
    .filter((vinculo) => vinculo.papel_celula === PapelCelula.LIDER_CELULA)
    .map((vinculo) => ({
      membroId: Number(vinculo.membros?.id),
      nome: vinculo.membros?.nome ?? null,
    }))
    .filter((lider) => Number.isFinite(lider.membroId) && lider.membroId > 0);
}

function nomesDosLideres(lideres: LiderCelulaDto[]): string | null {
  const nomes = lideres
    .map((lider) => lider.nome?.trim() ?? "")
    .filter((nome) => nome.length > 0);
  return nomes.length > 0 ? nomes.join(", ") : null;
}

export function rowToCelulaListItemDto(row: CelulaListRow): CelulaListItemDto {
  const vinculosAtivos = getVinculosAtivos(row);
  const lideres = lideresFromVinculos(vinculosAtivos);

  return {
    id: Number(row.id),
    nome: String(row.nome),
    liderNome: nomesDosLideres(lideres),
    lideres,
    categoria: row.categoria != null ? String(row.categoria) : null,
    status: statusFromRow(row),
    totalMembros: vinculosAtivos.length,
  };
}

export function rowToCelula(row: CelulaRow): Celula {
  return {
    id: Number(row.id),
    grupoId: row.grupo_id != null ? Number(row.grupo_id) : null,
    nome: String(row.nome),
    categoria: row.categoria != null ? String(row.categoria) : null,
    diaSemana: row.dia_semana != null ? String(row.dia_semana) : null,
    horario: row.horario != null ? String(row.horario) : null,
    local: row.local != null ? String(row.local) : null,
    status: statusFromRow(row),
    criadoEm: String(row.criado_em),
    criadoPor: String(row.criado_por),
    atualizadoEm: row.atualizado_em != null ? String(row.atualizado_em) : null,
    atualizadoPor: row.atualizado_por != null ? String(row.atualizado_por) : null,
    deletado: Boolean(row.deletado),
  };
}

export function celulaToInsertPayload(celula: Celula): CelulaInsertPayload {
  return {
    grupo_id: celula.grupoId,
    nome: celula.nome,
    categoria: celula.categoria,
    dia_semana: celula.diaSemana,
    horario: celula.horario,
    local: celula.local,
    status: celula.status,
    ativa: ativaFromStatus(celula.status),
    criado_em: celula.criadoEm,
    criado_por: celula.criadoPor,
    deletado: celula.deletado,
  };
}

export function celulaToUpdatePayload(
  dados: {
    grupoId: number | null;
    nome: string;
    categoria: string | null;
    diaSemana: string | null;
    horario: string | null;
    local: string | null;
  },
  atualizadoPor: string,
  atualizadoEm: string,
): CelulaUpdatePayload {
  return {
    grupo_id: dados.grupoId,
    nome: dados.nome,
    categoria: dados.categoria,
    dia_semana: dados.diaSemana,
    horario: dados.horario,
    local: dados.local,
    atualizado_em: atualizadoEm,
    atualizado_por: atualizadoPor,
  };
}

export function rowToCelulaDetalheDto(row: CelulaListRow): CelulaDetalheDto {
  const listItem = rowToCelulaListItemDto(row);
  const grupo =
    row.grupos != null && !row.grupos.deletado ? row.grupos : null;

  return {
    ...listItem,
    liderMembroId: listItem.lideres[0]?.membroId ?? null,
    grupoId: row.grupo_id != null ? Number(row.grupo_id) : null,
    grupoNome: grupo?.nome != null ? String(grupo.nome) : null,
    diaSemana: row.dia_semana != null ? String(row.dia_semana) : null,
    horario: row.horario != null ? String(row.horario) : null,
    local: row.local != null ? String(row.local) : null,
  };
}

export function rowToGrupo(row: GrupoRow): Grupo {
  return {
    id: Number(row.id),
    nome: String(row.nome),
    grupoPai: row.grupo_pai != null ? Number(row.grupo_pai) : null,
    tipo: row.tipo != null ? String(row.tipo) : null,
    deletado: Boolean(row.deletado),
  };
}

export function rowToGrupoListItemDto(row: GrupoRow): GrupoListItemDto {
  return {
    id: Number(row.id),
    nome: String(row.nome),
  };
}
