"use server";

import type {
  CandidatoVinculoDto,
  MembroDaCelulaListItemDto,
} from "@/modules/celulas/application/dtos";
import { MembrosCelulaService } from "@/modules/celulas/application/membros-celula.service";
import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import { CelulaRepository } from "@/modules/celulas/infra/celula.repository";
import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import { AutorizacaoService } from "@/modules/controleacesso/application/autorizacao.service";
import { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { UsuarioRepository } from "@/modules/controleacesso/infra/usuario.repository";
import { createClient } from "@/shared/supabase/server";
import { revalidatePath } from "next/cache";

async function getMembrosCelulaService(): Promise<MembrosCelulaService> {
  const supabase = await createClient();
  return new MembrosCelulaService(
    new MembrosCelulaRepository(supabase),
    new CelulaRepository(supabase),
  );
}

async function getAutorizacaoService(): Promise<AutorizacaoService> {
  const supabase = await createClient();
  return new AutorizacaoService(
    new UserProfileRepository(supabase),
    new UsuarioRepository(supabase),
    new MembrosCelulaRepository(supabase),
  );
}

async function getAuthenticatedUser(): Promise<{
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

  return {
    userId: user.id,
    audit: user.email ?? user.id,
  };
}

async function exigirLiderancaDaSessao(): Promise<{
  celulaId: number;
  audit: string;
}> {
  const { userId, audit } = await getAuthenticatedUser();
  const autorizacao = await getAutorizacaoService();
  const celulaId = await autorizacao.exigirLiderancaCelula(userId);
  return { celulaId, audit };
}

async function exigirVinculoDaCelulaDaSessao(vinculoId: number): Promise<{
  celulaId: number;
  audit: string;
  papelCelula: PapelCelula | null;
}> {
  const { celulaId, audit } = await exigirLiderancaDaSessao();
  const service = await getMembrosCelulaService();
  const vinculo = await service.findVinculo(vinculoId);

  if (!vinculo || vinculo.celulaId !== celulaId) {
    throw new Error("Este vínculo não pertence à célula da sessão.");
  }

  return { celulaId, audit, papelCelula: vinculo.papelCelula };
}

function revalidateMembros() {
  revalidatePath("/membros");
}

export async function listMembrosDaCelula(
  celulaId: number,
): Promise<MembroDaCelulaListItemDto[]> {
  const service = await getMembrosCelulaService();
  return service.listMembros(celulaId);
}

export async function listTodosMembrosDaCelula(
  celulaId: number,
): Promise<MembroDaCelulaListItemDto[]> {
  const service = await getMembrosCelulaService();
  return service.listTodosMembros(celulaId);
}

export async function listMembrosAcompanhados(
  celulaId: number,
): Promise<MembroDaCelulaListItemDto[]> {
  const service = await getMembrosCelulaService();
  return service.listMembrosAcompanhados(celulaId);
}

export async function listMembrosDaCelulaParaData(
  celulaId: number,
  data: string,
): Promise<MembroDaCelulaListItemDto[]> {
  const service = await getMembrosCelulaService();
  return service.listMembrosNaData(celulaId, data);
}

export async function listCandidatosVinculo(
  busca?: string,
): Promise<CandidatoVinculoDto[]> {
  const { celulaId } = await exigirLiderancaDaSessao();
  const service = await getMembrosCelulaService();
  return service.listCandidatosVinculo(celulaId, busca);
}

export async function vincularMembroExistente(
  membroId: number,
  papel: string,
): Promise<void> {
  const { celulaId, audit } = await exigirLiderancaDaSessao();
  const service = await getMembrosCelulaService();
  await service.vincularMembro(celulaId, membroId, papel, audit);
  revalidateMembros();
}

export async function alterarPapelMembroDaCelula(
  vinculoId: number,
  papel: string,
): Promise<void> {
  const { audit } = await exigirVinculoDaCelulaDaSessao(vinculoId);
  const service = await getMembrosCelulaService();
  await service.atualizarPapel(vinculoId, papel, audit);
  revalidateMembros();
}

export async function desvincularMembroDaCelula(
  vinculoId: number,
): Promise<void> {
  const { audit, papelCelula } =
    await exigirVinculoDaCelulaDaSessao(vinculoId);

  if (
    papelCelula === PapelCelula.LIDER_CELULA ||
    papelCelula === PapelCelula.AUXILIAR_CELULA
  ) {
    throw new Error(
      "A liderança só pode desvincular membro ou visitante.",
    );
  }

  const service = await getMembrosCelulaService();
  await service.desvincular(vinculoId, audit);
  revalidateMembros();
}
