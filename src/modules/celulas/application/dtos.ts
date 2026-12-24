import type { PapelCelula } from "../domain/papel-celula";
import type { StatusCelula } from "../domain/status-celula";

export interface MembroDaCelulaListItemDto {
  id: number;
  vinculoId: number;
  celulaId: number;
  userId: string | null;
  nome: string | null;
  funcao: PapelCelula | null;
  email: string | null;
  telefone: string | null;
  dataNascimento: string | null;
  endereco: string | null;
  estadoCivil: string | null;
  conjuge: string | null;
  filhos: string | null;
  discipulador: string | null;
  discipulando: string | null;
  ministerio: string | null;
  avatarUrl: string | null;
  ativo: boolean;
  dataEntrada: string | null;
}

export interface LiderCelulaDto {
  membroId: number;
  nome: string | null;
}

export interface CelulaListItemDto {
  id: number;
  nome: string;
  liderNome: string | null;
  lideres: LiderCelulaDto[];
  categoria: string | null;
  status: StatusCelula;
  totalMembros: number;
}

export interface CelulaDetalheDto {
  id: number;
  nome: string;
  liderNome: string | null;
  liderMembroId: number | null;
  lideres: LiderCelulaDto[];
  categoria: string | null;
  status: StatusCelula;
  grupoId: number | null;
  grupoNome: string | null;
  diaSemana: string | null;
  horario: string | null;
  local: string | null;
  totalMembros: number;
}

export interface CreateCelulaDto {
  nome: string;
  categoria: string;
  grupoId?: number | null;
  liderMembroId?: number | null;
  liderMembroIds?: number[];
  diaSemana?: string | null;
  horario?: string | null;
  local?: string | null;
  status?: StatusCelula;
}

export interface UpdateCelulaDto {
  nome: string;
  categoria: string;
  grupoId?: number | null;
  diaSemana?: string | null;
  horario?: string | null;
  local?: string | null;
}

export interface GrupoListItemDto {
  id: number;
  nome: string;
}

export interface VinculoCelulaResumoDto {
  celulaId: number;
  celulaNome: string;
  papel: PapelCelula | null;
}

export interface CandidatoVinculoDto {
  id: number;
  nome: string | null;
  celulas: VinculoCelulaResumoDto[];
}

export interface VinculoCelulaDto {
  id: number;
  celulaId: number;
  membroId: number;
  papelCelula: PapelCelula | null;
  dataSaida: string | null;
}
