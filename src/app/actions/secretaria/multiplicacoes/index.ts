"use server";

import type { MultiplicacaoEmAnaliseDto } from "@/modules/multiplicacao/application/dtos";
import { MultiplicacaoService } from "@/modules/multiplicacao/application/multiplicacao.service";
import { MultiplicacaoRepository } from "@/modules/multiplicacao/infra/multiplicacao.repository";
import { MembrosCelulaService } from "@/modules/celulas/application/membros-celula.service";
import { CelulaRepository } from "@/modules/celulas/infra/celula.repository";
import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import { AutorizacaoService } from "@/modules/controleacesso/application/autorizacao.service";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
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

function revalidateMultiplicacoes(celulaOrigemId?: number) {
  revalidatePath("/secretaria/multiplicacoes");
  revalidatePath("/secretaria/celulas");
  revalidatePath("/multiplicacao");
  if (celulaOrigemId != null) {
    revalidatePath(`/secretaria/celulas/${celulaOrigemId}`);
  }
}

export async function listMultiplicacoesEmAnalise(): Promise<
  MultiplicacaoEmAnaliseDto[]
> {
  await exigirSecretaria();
  const service = await getMultiplicacaoService();
  return service.listEmAnalise();
}

export async function aprovarMultiplicacao(
  multiplicacaoId: number,
): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getMultiplicacaoService();
  await service.aprovar(multiplicacaoId, audit);
  revalidateMultiplicacoes();
}

export async function rejeitarMultiplicacao(
  multiplicacaoId: number,
  motivo: string,
): Promise<void> {
  const { audit } = await exigirSecretaria();
  const service = await getMultiplicacaoService();
  await service.rejeitar(multiplicacaoId, motivo, audit);
  revalidateMultiplicacoes();
}
