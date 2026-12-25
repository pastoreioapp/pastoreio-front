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

export interface ContaUsuarioDto {
    id: string;
    nome: string;
    email: string;
    telefone: string;
    perfis: string[];
    ativo: boolean;
    /** Conta de quem está consultando: sem inativação nem troca de papéis. */
    propriaConta: boolean;
}

export interface CreateContaUsuarioDto {
    nome?: string;
    email?: string;
    telefone?: string;
    senha: string;
    /** Somente papéis atribuíveis. */
    papeis: string[];
}

/** Campo omitido permanece como está. */
export interface UpdateContaUsuarioDto {
    nome?: string;
    email?: string;
    telefone?: string;
}

export interface UpdatePapeisContaDto {
    /** Conjunto final dos papéis atribuíveis; os administrativos são conservados. */
    papeis: string[];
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
