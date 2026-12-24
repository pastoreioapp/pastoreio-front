import { PAPEIS_CELULA_LIDERANCA } from "@/modules/celulas/domain/papel-celula";
import type { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import { PAPEIS_LIDERANCA_CELULA } from "../domain/types";
import type { UserProfileRepository } from "../infra/user-profile.repository";
import type { UsuarioRepository } from "../infra/usuario.repository";

function toMembroId(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return value;
  }

  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return null;
}

export class AutorizacaoService {
  constructor(
    private readonly userProfileRepository: UserProfileRepository,
    private readonly usuarioRepository: UsuarioRepository,
    private readonly membrosCelulaRepository: MembrosCelulaRepository,
  ) {}

  async exigirPerfil(
    userId: string,
    perfis: readonly string[],
  ): Promise<void> {
    const perfisUsuario = await this.userProfileRepository.findProfiles(userId);
    const autorizado = perfis.some((perfil) => perfisUsuario.includes(perfil));

    if (!autorizado) {
      throw new Error(
        "Você não tem permissão para realizar esta operação.",
      );
    }
  }

  async exigirLiderancaCelula(userId: string): Promise<number> {
    await this.exigirPerfil(userId, PAPEIS_LIDERANCA_CELULA);

    const membro = await this.usuarioRepository.findByUserId(userId);
    const membroId = toMembroId(membro?.id);
    if (membroId == null) {
      throw new Error(
        "Nenhuma célula vinculada foi encontrada para o usuário logado.",
      );
    }

    const contexto =
      await this.membrosCelulaRepository.findCelulaContextByMembroId(
        membroId,
        PAPEIS_CELULA_LIDERANCA,
      );

    if (!contexto) {
      throw new Error(
        "Nenhuma célula vinculada foi encontrada para o usuário logado.",
      );
    }

    return contexto.celulaId;
  }
}
