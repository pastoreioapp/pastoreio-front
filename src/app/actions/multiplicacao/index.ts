"use server";

import type {
  CreateMultiplicacaoDto,
  MultiplicacaoListItemDto,
  UpdateMultiplicacaoDto,
} from "@/modules/multiplicacao/application/dtos";
import { MultiplicacaoService } from "@/modules/multiplicacao/application/multiplicacao.service";
import { MultiplicacaoRepository } from "@/modules/multiplicacao/infra/multiplicacao.repository";
import { MembrosCelulaService } from "@/modules/celulas/application/membros-celula.service";
import { CelulaRepository } from "@/modules/celulas/infra/celula.repository";
import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import { AutorizacaoService } from "@/modules/controleacesso/application/autorizacao.service";
import { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { UsuarioRepository } from "@/modules/controleacesso/infra/usuario.repository";
import { createClient } from "@/shared/supabase/server";
import { revalidatePath } from "next/cache";

async function getMultiplicacaoService(): Promise<MultiplicacaoService> {
  const supabase = await createClient();
  const celulaRepo = new CelulaRepository(supabase);
  const membrosCelulaRepo = new MembrosCelulaRepository(supabase);
  return new MultiplicacaoService(
    new MultiplicacaoRepository(supabase),
    celulaRepo,
    membrosCelulaRepo,
    new MembrosCelulaService(membrosCelulaRepo, celulaRepo),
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
  const supabase = await createClient();
  const autorizacao = new AutorizacaoService(
    new UserProfileRepository(supabase),
    new UsuarioRepository(supabase),
    new MembrosCelulaRepository(supabase),
  );
  const celulaId = await autorizacao.exigirLiderancaCelula(userId);
  return { celulaId, audit };
}

function recusarOutraCelula(celulaOrigemId: number, celulaDaSessao: number) {
  if (celulaOrigemId !== celulaDaSessao) {
    throw new Error("Esta multiplicação não pertence à célula da sessão.");
  }
}

function revalidateMultiplicacao() {
  revalidatePath("/multiplicacao");
  revalidatePath("/secretaria/multiplicacoes");
  revalidatePath("/secretaria/celulas");
}

export async function listMultiplicacoesDaCelula(
  celulaId: number,
): Promise<MultiplicacaoListItemDto[]> {
  const { celulaId: celulaDaSessao } = await exigirLiderancaDaSessao();
  recusarOutraCelula(celulaId, celulaDaSessao);
  const service = await getMultiplicacaoService();
  return service.list(celulaDaSessao);
}

export async function createMultiplicacao(
  dto: CreateMultiplicacaoDto,
): Promise<{ id: number; celulaDestinoId: number | null }> {
  const { celulaId, audit } = await exigirLiderancaDaSessao();
  recusarOutraCelula(dto.celulaOrigemId, celulaId);
  const service = await getMultiplicacaoService();
  const criada = await service.create({ ...dto, celulaOrigemId: celulaId }, audit);
  revalidateMultiplicacao();
  return criada;
}

export async function updateMultiplicacao(
  dto: UpdateMultiplicacaoDto,
): Promise<void> {
  const { celulaId, audit } = await exigirLiderancaDaSessao();
  recusarOutraCelula(dto.celulaOrigemId, celulaId);
  const service = await getMultiplicacaoService();
  await service.update({ ...dto, celulaOrigemId: celulaId }, audit);
  revalidateMultiplicacao();
}

export async function solicitarAnaliseMultiplicacao(
  multiplicacaoId: number,
  celulaOrigemId: number,
): Promise<void> {
  const { celulaId, audit } = await exigirLiderancaDaSessao();
  recusarOutraCelula(celulaOrigemId, celulaId);
  const service = await getMultiplicacaoService();
  await service.solicitarAnalise(multiplicacaoId, celulaId, audit);
  revalidateMultiplicacao();
}

export async function deleteMultiplicacao(
  multiplicacaoId: number,
  celulaOrigemId: number,
): Promise<void> {
  const { celulaId, audit } = await exigirLiderancaDaSessao();
  recusarOutraCelula(celulaOrigemId, celulaId);
  const service = await getMultiplicacaoService();
  await service.delete(multiplicacaoId, celulaId, audit);
  revalidateMultiplicacao();
}
