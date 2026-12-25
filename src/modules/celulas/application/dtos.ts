import type { PapelCelula } from "../domain/papel-celula";
import type { StatusCelula } from "../domain/status-celula";
import type { TipoGrupo } from "../domain/tipo-grupo";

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
  grupoId: number | null;
  liderNome: string | null;
  lideres: LiderCelulaDto[];
  categoria: string | null;
  status: StatusCelula;
  /** Preenchido na estrutura de grupos para exibição na UI. */
  statusRotulo?: string;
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
  tipo: TipoGrupo;
  tipoRotulo: string;
  grupoPai: number | null;
  caminho: string;
}

export interface GrupoEstruturaDto {
  id: number;
  nome: string;
  tipo: TipoGrupo;
  tipoRotulo: string;
  permiteSubgrupo: boolean;
  grupoPai: number | null;
  subgrupos: GrupoEstruturaDto[];
  celulas: CelulaListItemDto[];
}

export interface TipoGrupoCatalogoItemDto {
  tipo: TipoGrupo;
  rotulo: string;
  superiorImediato: TipoGrupo | null;
  superiorRotulo: string | null;
}

export interface GruposApresentacaoDto {
  catalogoTiposGrupo: TipoGrupoCatalogoItemDto[];
  tipoGrupoTopo: TipoGrupo;
  tipoGrupoMaisEspecifico: TipoGrupo;
}

export interface EstruturaGruposDto {
  sedes: GrupoEstruturaDto[];
  celulasSemGrupo: CelulaListItemDto[];
  apresentacao: GruposApresentacaoDto;
}

export interface CreateGrupoDto {
  nome: string;
  tipo: TipoGrupo;
  grupoPai: number | null;
}

export interface UpdateGrupoDto {
  nome: string;
  tipo: TipoGrupo;
  grupoPai: number | null;
}

export type ResultadoMutacaoVinculoDto<T = null> =
  | { success: true; data: T }
  | { success: false; code: "RECUSADA" | "OPERACAO_INCOMPLETA"; error: string };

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
