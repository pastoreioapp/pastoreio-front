"use server";

import { createClient } from "@/shared/supabase/server";
import { MembroRepository } from "@/modules/secretaria/infra/membro.repository";
import { MembroService } from "@/modules/secretaria/application/membro.service";
import { CadastroMembroService } from "@/modules/secretaria/application/cadastro-membro.service";
import { CelulaRepository } from "@/modules/celulas/infra/celula.repository";
import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import { MembrosCelulaService } from "@/modules/celulas/application/membros-celula.service";
import { AutorizacaoService } from "@/modules/controleacesso/application/autorizacao.service";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { UsuarioRepository } from "@/modules/controleacesso/infra/usuario.repository";
import { TrajetoriaRepository } from "@/modules/trajetoria/infra/trajetoria.repository";
import { TrajetoriaService } from "@/modules/trajetoria/application/trajetoria.service";
import { InscricaoRepository } from "@/modules/cursos/infra/inscricao.repository";
import { InscricaoService } from "@/modules/cursos/application/inscricao.service";
import type {
    CreateMembroDto,
    UpdateMembroDto,
} from "@/modules/secretaria/application/dtos";
import { revalidatePath } from "next/cache";

async function getMembroService(): Promise<MembroService> {
    const supabase = await createClient();
    const repo = new MembroRepository(supabase);
    return new MembroService(repo);
}

async function getMembrosCelulaService(): Promise<MembrosCelulaService> {
    const supabase = await createClient();
    return new MembrosCelulaService(
        new MembrosCelulaRepository(supabase),
        new CelulaRepository(supabase),
    );
}

async function getTrajetoriaService(): Promise<TrajetoriaService> {
    const supabase = await createClient();
    const repo = new TrajetoriaRepository(supabase);
    return new TrajetoriaService(repo);
}

async function getInscricaoService(): Promise<InscricaoService> {
    const supabase = await createClient();
    const repo = new InscricaoRepository(supabase);
    return new InscricaoService(repo);
}

async function getCadastroMembroService(): Promise<CadastroMembroService> {
    return new CadastroMembroService(
        await getMembroService(),
        await getMembrosCelulaService(),
        await getTrajetoriaService(),
        await getInscricaoService(),
    );
}

async function getAuditUserId(): Promise<string> {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    return user?.email ?? user?.id ?? "sistema";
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

async function getAutorizacaoService(): Promise<AutorizacaoService> {
    const supabase = await createClient();
    return new AutorizacaoService(
        new UserProfileRepository(supabase),
        new UsuarioRepository(supabase),
        new MembrosCelulaRepository(supabase),
    );
}

async function resolverCelulaCadastro(
    celulaIdInformada?: number,
): Promise<number | undefined> {
    const { userId } = await getAuthenticatedUser();
    const supabase = await createClient();
    const profiles = await new UserProfileRepository(supabase).findProfiles(
        userId,
    );
    const ehSecretaria = SECRETARIA_ROLES.some((perfil) =>
        profiles.includes(perfil),
    );

    if (ehSecretaria) {
        return celulaIdInformada;
    }

    const autorizacao = await getAutorizacaoService();
    return autorizacao.exigirLiderancaCelula(userId);
}

async function exigirVinculoDaLiderancaSeNecessario(
    vinculoId: number | undefined,
): Promise<void> {
    if (vinculoId == null) return;

    const { userId } = await getAuthenticatedUser();
    const supabase = await createClient();
    const profiles = await new UserProfileRepository(supabase).findProfiles(
        userId,
    );
    const ehSecretaria = SECRETARIA_ROLES.some((perfil) =>
        profiles.includes(perfil),
    );
    if (ehSecretaria) return;

    const autorizacao = await getAutorizacaoService();
    const celulaId = await autorizacao.exigirLiderancaCelula(userId);
    const service = await getMembrosCelulaService();
    const vinculo = await service.findVinculo(vinculoId);

    if (!vinculo || vinculo.celulaId !== celulaId) {
        throw new Error("Este vínculo não pertence à célula da sessão.");
    }
}

export async function listMembros() {
    const service = await getMembroService();
    return service.list();
}

export async function getMembro(id: number) {
    const service = await getMembroService();
    return service.get(id);
}

export async function createMembro(dto: CreateMembroDto) {
    const service = await getMembroService();
    const audit = await getAuditUserId();
    const membro = await service.create(dto, audit);
    return {
        id: membro.id,
        userId: membro.userId,
        ativo: membro.ativo,
        dataNascimento: membro.dataNascimento,
    };
}

export async function updateMembro(id: number, dto: UpdateMembroDto) {
    const service = await getMembroService();
    const audit = await getAuditUserId();
    await service.update(id, dto, audit);
}

export async function updateMembroFromUI(
    id: number,
    payload: any,
    celulaId?: number,
) {
    try {
        await exigirVinculoDaLiderancaSeNecessario(payload?.vinculoId);
        const service = await getCadastroMembroService();
        const audit = await getAuditUserId();
        await service.updateFromUI(id, payload, audit);

        revalidatePath("/membros");
        if (celulaId) {
            revalidatePath("/secretaria/celulas");
            revalidatePath(`/secretaria/celulas/${celulaId}`);
        }
        return { success: true };
    } catch (error: unknown) {
        console.error("Erro na Server Action updateMembroFromUI:", error);
        return {
            success: false,
            error:
                error instanceof Error
                    ? error.message
                    : "Não foi possível atualizar o membro.",
        };
    }
}

export async function deleteMembro(id: number) {
    const service = await getMembroService();
    await service.delete(id);
}

export async function createMembroFromUI(payload: any, celulaId?: number) {
    try {
        const celulaDaOperacao = await resolverCelulaCadastro(celulaId);
        const service = await getCadastroMembroService();
        const audit = await getAuditUserId();

        const membro = await service.createFromUI(
            payload,
            celulaDaOperacao,
            audit,
        );

        revalidatePath("/membros");
        if (celulaId) {
            revalidatePath("/secretaria/celulas");
            revalidatePath(`/secretaria/celulas/${celulaId}`);
        }
        return { success: true, data: { id: membro.id } };
    } catch (error: any) {
        console.error("Erro na Server Action createMembroFromUI:", error);
        return { success: false, error: error.message };
    }
}