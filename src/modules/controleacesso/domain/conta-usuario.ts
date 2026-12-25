export interface ContaAuth {
  id: string;
  nome: string;
  email: string;
  telefone: string;
}

export interface AcessoConta {
  userId: string;
  perfis: string[];
  ativo: boolean;
}

export const TAMANHO_MINIMO_SENHA = 6;

export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** Dígitos no padrão gravado na Auth (código do país 55 sem o +). */
export function digitosTelefoneAuth(valor: string): string {
  const digitos = somenteDigitos(valor);
  if (digitos.length === 10 || digitos.length === 11) {
    return `55${digitos}`;
  }

  return digitos;
}

export function normalizarEmail(valor: string): string {
  const email = valor.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Informe um e-mail válido.");
  }

  return email;
}

/** Telefone brasileiro em E.164, o mesmo formato usado no cadastro público. */
export function normalizarTelefone(valor: string): string {
  const digitos = somenteDigitos(valor);

  if (digitos.length === 10 || digitos.length === 11) {
    return `+55${digitos}`;
  }

  if (
    digitos.startsWith("55") &&
    (digitos.length === 12 || digitos.length === 13)
  ) {
    return `+${digitos}`;
  }

  throw new Error("Informe um telefone válido, com DDD.");
}

export function exigirSenhaValida(senha: unknown): string {
  if (typeof senha !== "string" || senha.length < TAMANHO_MINIMO_SENHA) {
    throw new Error(
      `A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`,
    );
  }

  return senha;
}
