export interface UpdateUsuarioDto {
    nome?: string;
    sobrenome?: string;
    funcao?: string;
    telefone?: string;
    email?: string;
    nascimento?: string;
    endereco?: string;
    estadoCivil?: string;
    conjuge?: string;
    filhos?: "Sim" | "Não";
    ministerio?: string;
    avatarUrl?: string;
}

export interface UpdateUsuarioResultDto extends UpdateUsuarioDto {
    avatarUrl?: string;
}

export interface UsuarioPerfilUpdate {
    nome: string;
    email: string | null;
    telefone: string;
    endereco: string | null;
    nascimento: string | null;
    estadoCivil: string | null;
    conjuge: string | null;
    filhos: "Sim" | "Não";
    avatarUrl?: string;
}
