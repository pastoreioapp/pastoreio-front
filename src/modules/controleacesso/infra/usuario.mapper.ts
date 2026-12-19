import type { UsuarioPerfilUpdate } from "../application/dtos";
import type { UsuarioPersistencePayload } from "./usuario.types";

export function toUsuarioPersistencePayload(
    data: UsuarioPerfilUpdate,
): UsuarioPersistencePayload {
    const payload: UsuarioPersistencePayload = {
        nome: data.nome,
        email: data.email,
        telefone: data.telefone,
        endereco: data.endereco,
        data_nascimento: data.nascimento,
        estado_civil: data.estadoCivil,
        conjuge: data.conjuge,
        filhos: data.filhos,
    };

    if (data.avatarUrl) {
        payload.avatar_url = data.avatarUrl;
    }

    return payload;
}
