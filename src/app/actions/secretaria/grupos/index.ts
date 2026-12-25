"use server";

import { revalidatePath } from "next/cache";
import { resultadoMutacaoVinculo } from "@/modules/celulas/application/compensacao-vinculos";
import type {
  CreateGrupoDto,
  EstruturaGruposDto,
  GrupoListItemDto,
  ResultadoMutacaoVinculoDto,
  UpdateGrupoDto,
} from "@/modules/celulas/application/dtos";
import { GrupoService } from "@/modules/celulas/application/grupo.service";
import { CelulaRepository } from "@/modules/celulas/infra/celula.repository";
import { GrupoRepository } from "@/modules/celulas/infra/grupo.repository";
import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import { AutorizacaoService } from "@/modules/controleacesso/application/autorizacao.service";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { UsuarioRepository } from "@/modules/controleacesso/infra/usuario.repository";
import { createClient } from "@/shared/supabase/server";

async function getGrupoService() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error("Usuário não autenticado.");

  const autorizacao = new AutorizacaoService(
    new UserProfileRepository(supabase),
    new UsuarioRepository(supabase),
    new MembrosCelulaRepository(supabase),
  );
  await autorizacao.exigirPerfil(user.id, SECRETARIA_ROLES);

  return {
    userId: user.id,
    service: new GrupoService(new GrupoRepository(supabase), new CelulaRepository(supabase)),
  };
}

function revalidarMutacao(resultado: ResultadoMutacaoVinculoDto<unknown>) {
  if (resultado.success || resultado.code === "OPERACAO_INCOMPLETA") {
    revalidatePath("/secretaria/grupos");
    revalidatePath("/secretaria/celulas");
    revalidatePath("/secretaria/celulas/[id]", "page");
  }
}

export async function getEstruturaGrupos(): Promise<EstruturaGruposDto> {
  const { service } = await getGrupoService();
  return service.getEstrutura();
}

export async function listGrupos(): Promise<GrupoListItemDto[]> {
  const { service } = await getGrupoService();
  return service.listOpcoes();
}

export async function createGrupo(dto: CreateGrupoDto): Promise<ResultadoMutacaoVinculoDto<{ id: number }>> {
  const { service, userId } = await getGrupoService();
  const resultado = await resultadoMutacaoVinculo(() => service.create(dto, userId));
  revalidarMutacao(resultado);
  return resultado;
}

export async function updateGrupo(id: number, dto: UpdateGrupoDto): Promise<ResultadoMutacaoVinculoDto> {
  const { service, userId } = await getGrupoService();
  const resultado = await resultadoMutacaoVinculo(async () => {
    await service.update(id, dto, userId);
    return null;
  });
  revalidarMutacao(resultado);
  return resultado;
}

export async function vincularCelulasAoGrupo(
  grupoId: number,
  celulaIds: number[],
): Promise<ResultadoMutacaoVinculoDto> {
  const { service, userId } = await getGrupoService();
  const resultado = await resultadoMutacaoVinculo(async () => {
    await service.vincularCelulas(grupoId, celulaIds, userId);
    return null;
  });
  revalidarMutacao(resultado);
  return resultado;
}

export async function excluirGrupo(id: number): Promise<ResultadoMutacaoVinculoDto> {
  const { service, userId } = await getGrupoService();
  const resultado = await resultadoMutacaoVinculo(async () => {
    await service.excluir(id, userId);
    return null;
  });
  revalidarMutacao(resultado);
  return resultado;
}
