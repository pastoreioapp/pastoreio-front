"use server";

import { revalidatePath } from "next/cache";
import { AutorizacaoService } from "@/modules/controleacesso/application/autorizacao.service";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { UsuarioRepository } from "@/modules/controleacesso/infra/usuario.repository";
import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import type {
  EstruturaTrajetoriaDto,
  ResultadoTrajetoriaDto,
  SalvarFaseDto,
  SalvarPassoDto,
} from "@/modules/trajetoria/application/dtos";
import { resultadoTrajetoria } from "@/modules/trajetoria/application/erro-trajetoria";
import { GestaoTrajetoriaService } from "@/modules/trajetoria/application/gestao-trajetoria.service";
import { TrajetoriaRepository } from "@/modules/trajetoria/infra/trajetoria.repository";
import { createClient } from "@/shared/supabase/server";

async function getGestaoTrajetoriaService() {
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
    service: new GestaoTrajetoriaService(new TrajetoriaRepository(supabase)),
  };
}

async function alterar<T>(
  executar: (service: GestaoTrajetoriaService, userId: string) => Promise<T>,
): Promise<ResultadoTrajetoriaDto<T>> {
  const { service, userId } = await getGestaoTrajetoriaService();
  const resultado = await resultadoTrajetoria(() => executar(service, userId));
  // Também após uma recusa: ela pode ocorrer depois de parte das linhas gravadas.
  revalidatePath("/secretaria/trajetoria");
  revalidatePath("/membros");
  revalidatePath("/secretaria/celulas/[id]", "page");
  return resultado;
}

export async function getEstruturaTrajetoria(): Promise<EstruturaTrajetoriaDto | null> {
  const { service } = await getGestaoTrajetoriaService();
  return service.getEstrutura();
}

export async function contarConclusoesPasso(
  passoId: number,
): Promise<ResultadoTrajetoriaDto<number>> {
  const { service } = await getGestaoTrajetoriaService();
  return resultadoTrajetoria(() => service.contarConclusoes(passoId));
}

export async function criarFase(
  dto: SalvarFaseDto,
): Promise<ResultadoTrajetoriaDto<{ id: number }>> {
  return alterar((service, userId) => service.criarFase(dto, userId));
}

export async function renomearFase(
  faseId: number,
  dto: SalvarFaseDto,
): Promise<ResultadoTrajetoriaDto> {
  return alterar(async (service, userId) => {
    await service.renomearFase(faseId, dto, userId);
    return null;
  });
}

export async function reordenarFases(ids: number[]): Promise<ResultadoTrajetoriaDto> {
  return alterar(async (service, userId) => {
    await service.reordenarFases(ids, userId);
    return null;
  });
}

export async function excluirFase(faseId: number): Promise<ResultadoTrajetoriaDto> {
  return alterar(async (service, userId) => {
    await service.excluirFase(faseId, userId);
    return null;
  });
}

export async function criarPasso(
  dto: SalvarPassoDto,
): Promise<ResultadoTrajetoriaDto<{ id: number }>> {
  return alterar((service, userId) => service.criarPasso(dto, userId));
}

export async function editarPasso(
  passoId: number,
  dto: SalvarPassoDto,
): Promise<ResultadoTrajetoriaDto> {
  return alterar(async (service, userId) => {
    await service.editarPasso(passoId, dto, userId);
    return null;
  });
}

export async function reordenarPassos(
  faseId: number | null,
  ids: number[],
): Promise<ResultadoTrajetoriaDto> {
  return alterar(async (service, userId) => {
    await service.reordenarPassos(faseId, ids, userId);
    return null;
  });
}

export async function excluirPasso(passoId: number): Promise<ResultadoTrajetoriaDto> {
  return alterar(async (service, userId) => {
    await service.excluirPasso(passoId, userId);
    return null;
  });
}
