"use server";

import type {
  CandidatoVinculoDto,
  CelulaDetalheDto,
  CelulaListItemDto,
  CreateCelulaDto,
  ResultadoMutacaoVinculoDto,
  UpdateCelulaDto,
} from "@/modules/celulas/application/dtos";
import { CelulaService } from "@/modules/celulas/application/celula.service";
import { resultadoMutacaoVinculo } from "@/modules/celulas/application/compensacao-vinculos";
import { MembrosCelulaService } from "@/modules/celulas/application/membros-celula.service";
import { CelulaRepository } from "@/modules/celulas/infra/celula.repository";
import { GrupoRepository } from "@/modules/celulas/infra/grupo.repository";
import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import type { StatusCelula } from "@/modules/celulas/domain/status-celula";
import { AutorizacaoService } from "@/modules/controleacesso/application/autorizacao.service";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { UsuarioRepository } from "@/modules/controleacesso/infra/usuario.repository";
import { MembroService } from "@/modules/secretaria/application/membro.service";
import type { MembroListItemDto } from "@/modules/secretaria/application/dtos";
import { MembroRepository } from "@/modules/secretaria/infra/membro.repository";
import { createClient } from "@/shared/supabase/server";
import { revalidatePath } from "next/cache";

async function getCelulaService(): Promise<CelulaService> {
  const supabase = await createClient();
  const repo = new CelulaRepository(supabase);
  const membrosCelulaService = new MembrosCelulaService(
    new MembrosCelulaRepository(supabase),
    repo,
  );
  return new CelulaService(repo, membrosCelulaService, new GrupoRepository(supabase));
}

async function getMembrosCelulaService(): Promise<MembrosCelulaService> {
  const supabase = await createClient();
  return new MembrosCelulaService(
    new MembrosCelulaRepository(supabase),
    new CelulaRepository(supabase),
  );
}

async function exigirSecretaria(): Promise<{
  userId: string;
  audit: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuário não autenticado.");
  }

  const autorizacao = new AutorizacaoService(
    new UserProfileRepository(supabase),
    new UsuarioRepository(supabase),
    new MembrosCelulaRepository(supabase),
  );
  await autorizacao.exigirPerfil(user.id, SECRETARIA_ROLES);

  return {
    userId: user.id,
    audit: user.email ?? user.id,
  };
}

function revalidateCelulas(celulaId?: number) {
  revalidatePath("/secretaria/grupos");
  revalidatePath("/secretaria/celulas");
  if (celulaId != null) {
    revalidatePath(`/secretaria/celulas/${celulaId}`);
  }
}

export async function listCelulas(): Promise<CelulaListItemDto[]> {
  await exigirSecretaria();
  const service = await getCelulaService();
  return service.list();
}

export async function getCelula(id: number): Promise<CelulaDetalheDto> {
  await exigirSecretaria();
  const service = await getCelulaService();
  return service.get(id);
}

export async function listMembrosDisponiveisParaLiderar(): Promise<
  MembroListItemDto[]
> {
  await exigirSecretaria();
  const supabase = await createClient();
  const membroService = new MembroService(new MembroRepository(supabase));
  const membrosCelulaService = new MembrosCelulaService(
    new MembrosCelulaRepository(supabase),
    new CelulaRepository(supabase),
  );

  const [membros, elegiveis] = await Promise.all([
    membroService.list(),
    membrosCelulaService.listLideresElegiveis(),
  ]);

  const ids = new Set(elegiveis.map((candidato) => candidato.id));
  return membros.filter((membro) => membro.ativo && ids.has(membro.id));
}

export async function listLideresElegiveis(
  celulaId?: number,
): Promise<CandidatoVinculoDto[]> {
  await exigirSecretaria();
  const service = await getMembrosCelulaService();
  return service.listLideresElegiveis(celulaId);
}

export async function listCandidatosVinculo(
  celulaId: number,
  busca?: string,
): Promise<CandidatoVinculoDto[]> {
  await exigirSecretaria();
  const service = await getMembrosCelulaService();
  return service.listCandidatosVinculo(celulaId, busca);
}

export async function createCelula(
  dto: CreateCelulaDto,
): Promise<{ id: number }> {
  const resultado = await createCelulaComResultado(dto);
  if (!resultado.success) throw new Error(resultado.error);
  return resultado.data;
}

export async function createCelulaComResultado(
  dto: CreateCelulaDto,
): Promise<ResultadoMutacaoVinculoDto<{ id: number }>> {
  const { userId } = await exigirSecretaria();
  const service = await getCelulaService();
  const resultado = await resultadoMutacaoVinculo(async () => {
    const celula = await service.create(dto, userId);
    return { id: celula.id };
  });
  if (resultado.success) revalidateCelulas(resultado.data.id);
  else if (resultado.code === "OPERACAO_INCOMPLETA") revalidateCelulas();
  return resultado;
}

export async function updateCelula(
  id: number,
  dto: UpdateCelulaDto,
): Promise<void> {
  const resultado = await updateCelulaComResultado(id, dto);
  if (!resultado.success) throw new Error(resultado.error);
}

export async function updateCelulaComResultado(
  id: number,
  dto: UpdateCelulaDto,
): Promise<ResultadoMutacaoVinculoDto> {
  const { userId } = await exigirSecretaria();
  const service = await getCelulaService();
  const resultado = await resultadoMutacaoVinculo(async () => {
    await service.update(id, dto, userId);
    return null;
  });
  if (resultado.success || resultado.code === "OPERACAO_INCOMPLETA") revalidateCelulas(id);
  return resultado;
}

export async function alterarStatusCelula(
  id: number,
  status: StatusCelula,
): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getCelulaService();
  await service.alterarStatus(id, status, audit);
  revalidateCelulas(id);
}

export async function excluirCelula(id: number): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getCelulaService();
  await service.excluir(id, audit);
  revalidateCelulas(id);
}

export async function vincularMembroCelula(
  celulaId: number,
  membroId: number,
  papel: string,
): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getMembrosCelulaService();
  await service.vincularMembro(celulaId, membroId, papel, audit);
  revalidateCelulas(celulaId);
}

export async function transferirMembroCelula(
  vinculoId: number,
  celulaDestinoId: number,
  papel: string,
): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getMembrosCelulaService();
  const vinculo = await service.findVinculo(vinculoId);
  await service.transferir(vinculoId, celulaDestinoId, papel, audit);
  revalidateCelulas(vinculo?.celulaId);
  revalidateCelulas(celulaDestinoId);
}

export async function alterarPapelMembroCelula(
  vinculoId: number,
  papel: string,
): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getMembrosCelulaService();
  const vinculo = await service.findVinculo(vinculoId);
  await service.atualizarPapel(vinculoId, papel, audit);
  revalidateCelulas(vinculo?.celulaId);
}

export async function acrescentarLiderCelula(
  celulaId: number,
  membroId: number,
): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getMembrosCelulaService();
  await service.acrescentarLider(celulaId, membroId, audit);
  revalidateCelulas(celulaId);
}

export async function trocarLiderCelula(
  celulaId: number,
  liderAtualMembroId: number,
  novoLiderMembroId: number,
  papelLiderAnterior: string | null,
): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getMembrosCelulaService();
  await service.trocarLider(
    celulaId,
    liderAtualMembroId,
    novoLiderMembroId,
    papelLiderAnterior,
    audit,
  );
  revalidateCelulas(celulaId);
}

export async function removerLiderCelula(
  celulaId: number,
  liderMembroId: number,
  papel: string,
): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getMembrosCelulaService();
  await service.removerLider(celulaId, liderMembroId, papel, audit);
  revalidateCelulas(celulaId);
}

export async function desvincularMembroCelula(
  vinculoId: number,
): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getMembrosCelulaService();
  const vinculo = await service.findVinculo(vinculoId);
  await service.desvincular(vinculoId, audit);
  revalidateCelulas(vinculo?.celulaId);
}
