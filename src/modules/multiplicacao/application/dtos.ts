import type { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import type { StatusMultiplicacao } from "../domain/status-multiplicacao";

export interface CreateMultiplicacaoMembroDto {
  membroId: number;
  papelCelula?: PapelCelula | null;
  liderNovaCelula?: boolean;
  observacoes?: string | null;
}

export interface CreateMultiplicacaoDto {
  celulaOrigemId: number;
  nomeCelulaDestino: string;
  liderMembroId?: number;
  liderMembroIds: number[];
  dataMultiplicacao?: string | null;
  observacoes?: string | null;
  membros: CreateMultiplicacaoMembroDto[];
}

export interface UpdateMultiplicacaoDto extends CreateMultiplicacaoDto {
  id: number;
}

export interface MultiplicacaoMembroListItemDto {
  id: number;
  membroId: number;
  nome: string | null;
  papelCelula: PapelCelula | null;
  liderNovaCelula: boolean;
  observacoes: string | null;
}

export interface MultiplicacaoListItemDto {
  id: number;
  celulaOrigemId: number;
  celulaOrigemNome: string | null;
  celulaDestinoId: number | null;
  celulaDestinoNome: string | null;
  nomeCelulaDestino: string | null;
  liderMembroId: number | null;
  liderMembroIds: number[];
  liderNome: string | null;
  liderNomes: string[];
  dataMultiplicacao: string | null;
  statusMultiplicacao: StatusMultiplicacao;
  observacoes: string | null;
  motivoRejeicao: string | null;
  decididoEm: string | null;
  decididoPor: string | null;
  criadoEm: string;
  totalMembros: number;
  membros: MultiplicacaoMembroListItemDto[];
}

export type MultiplicacaoEmAnaliseDto = MultiplicacaoListItemDto;
