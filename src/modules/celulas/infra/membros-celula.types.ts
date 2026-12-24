import type { PapelCelula } from "../domain/papel-celula";

export type VinculoCelulaCompleto = {
  id: number;
  celulaId: number;
  membroId: number;
  papelCelula: PapelCelula | null;
  dataEntrada: string | null;
  dataSaida: string | null;
  desvinculadoPor: string | null;
  criadoEm: string;
  criadoPor: string;
  atualizadoEm: string | null;
  atualizadoPor: string | null;
  deletado: boolean;
};

export type GravacaoVinculoLote = {
  id?: number;
  celulaId: number;
  membroId: number;
  papelCelula: PapelCelula;
  dataEntrada: string | null;
  dataSaida: string | null;
  desvinculadoPor: string | null;
  deletado: boolean;
  criadoEm: string;
  criadoPor: string;
  atualizadoEm: string | null;
  atualizadoPor: string | null;
};

export type VinculoLotePayload = {
  id?: number;
  celula_id: number;
  membro_id: number;
  papel_celula: string;
  data_entrada: string | null;
  data_saida: string | null;
  desvinculado_por: string | null;
  deletado: boolean;
  criado_em: string;
  criado_por: string;
  atualizado_em: string | null;
  atualizado_por: string | null;
};

export type CandidatoMembroRow = {
  id: number;
  nome: string | null;
};

export type CandidatoVinculoRow = {
  membro_id: number;
  celula_id: number;
  papel_celula: string | null;
  celulas:
    | { id: number; nome: string | null; deletado: boolean }
    | { id: number; nome: string | null; deletado: boolean }[]
    | null;
};

export type MembroCadastroRow = {
  id: number;
  nome: string | null;
  ativo: boolean | null;
  deletado: boolean | null;
};
