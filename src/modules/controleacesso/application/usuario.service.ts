import type { AvatarRepository } from "../infra/avatar.repository";
import type { UsuarioRepository } from "../infra/usuario.repository";
import type {
    UpdateUsuarioDto,
    UpdateUsuarioResultDto,
} from "./dtos";

export class UsuarioService {
    constructor(
        private readonly usuarioRepository: UsuarioRepository,
        private readonly avatarRepository: AvatarRepository,
    ) {}

    async update(
        dados: UpdateUsuarioDto,
        userId: string,
        avatarFile?: File,
    ): Promise<UpdateUsuarioResultDto> {
        let avatarUrl: string | undefined;
        if (avatarFile) {
            avatarUrl = await this.avatarRepository.upload(userId, avatarFile);
        }

        const nomeCompleto = `${dados.nome || ""} ${dados.sobrenome || ""}`.trim();
        const telefoneLimpo = dados.telefone
            ? String(dados.telefone).replace(/\D/g, "")
            : "";

        await this.usuarioRepository.upsertByUserId(
            userId,
            {
                nome: nomeCompleto,
                email: dados.email || null,
                telefone: telefoneLimpo,
                endereco: dados.endereco || null,
                nascimento: dados.nascimento ? dados.nascimento : null,
                estadoCivil: dados.estadoCivil || null,
                conjuge: dados.conjuge || null,
                filhos: dados.filhos || "Não",
                avatarUrl,
            },
            userId,
        );

        return { ...dados, avatarUrl };
    }
}
