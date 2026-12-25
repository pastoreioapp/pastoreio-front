"use server";

import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import { AutorizacaoService } from "@/modules/controleacesso/application/autorizacao.service";
import type {
  ContaUsuarioDto,
  CreateContaUsuarioDto,
  UpdateContaUsuarioDto,
  UpdatePapeisContaDto,
} from "@/modules/controleacesso/application/dtos";
import { GestaoUsuarioService } from "@/modules/controleacesso/application/gestao-usuario.service";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { ContaAuthRepository } from "@/modules/controleacesso/infra/conta-auth.repository";
import { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { UsuarioRepository } from "@/modules/controleacesso/infra/usuario.repository";
import { createAdminClient } from "@/shared/supabase/admin";
import { createClient } from "@/shared/supabase/server";
import { revalidatePath } from "next/cache";

async function exigirSecretaria(): Promise<string> {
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

  return user.id;
}

/** Chame somente depois de `exigirSecretaria`: o client ignora RLS. */
function getService(): GestaoUsuarioService {
  const admin = createAdminClient();
  return new GestaoUsuarioService(
    new ContaAuthRepository(admin),
    new UserProfileRepository(admin),
  );
}

function revalidateUsuarios() {
  revalidatePath("/secretaria/usuarios");
}

export async function listUsuarios(): Promise<ContaUsuarioDto[]> {
  const userId = await exigirSecretaria();
  return getService().list(userId);
}

export async function getUsuario(contaId: string): Promise<ContaUsuarioDto> {
  const userId = await exigirSecretaria();
  return getService().get(contaId, userId);
}

export async function createUsuario(
  dto: CreateContaUsuarioDto,
): Promise<ContaUsuarioDto> {
  const userId = await exigirSecretaria();
  const conta = await getService().create(dto, userId);
  revalidateUsuarios();
  return conta;
}

export async function updateUsuario(
  contaId: string,
  dto: UpdateContaUsuarioDto,
): Promise<ContaUsuarioDto> {
  const userId = await exigirSecretaria();
  const conta = await getService().update(contaId, dto, userId);
  revalidateUsuarios();
  return conta;
}

export async function updatePapeisUsuario(
  contaId: string,
  dto: UpdatePapeisContaDto,
): Promise<ContaUsuarioDto> {
  const userId = await exigirSecretaria();
  const conta = await getService().updatePapeis(contaId, dto, userId);
  revalidateUsuarios();
  return conta;
}

export async function inativarUsuario(
  contaId: string,
): Promise<ContaUsuarioDto> {
  const userId = await exigirSecretaria();
  const conta = await getService().inativar(contaId, userId);
  revalidateUsuarios();
  return conta;
}

export async function reativarUsuario(
  contaId: string,
): Promise<ContaUsuarioDto> {
  const userId = await exigirSecretaria();
  const conta = await getService().reativar(contaId, userId);
  revalidateUsuarios();
  return conta;
}
