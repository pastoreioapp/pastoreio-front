import type { AcessoConta } from "./conta-usuario";
import { Perfil, SECRETARIA_ROLES } from "./types";

export const PAPEIS_ATRIBUIVEIS: readonly Perfil[] = [
  Perfil.SECRETARIA,
  Perfil.LIDER_CELULA,
  Perfil.AUXILIAR_CELULA,
  Perfil.MEMBRO,
];

export const PAPEIS_PRESERVADOS: readonly Perfil[] = [
  Perfil.ADMINISTRADOR_IGREJA,
  Perfil.ADMINISTRADOR_SISTEMA,
];

export type OperacaoConta =
  | "ATUALIZAR"
  | "ALTERAR_PAPEIS"
  | "INATIVAR"
  | "REATIVAR";

const RECUSA_PROPRIA_CONTA: Record<OperacaoConta, string> = {
  ATUALIZAR: "Você não pode atualizar a própria conta por esta gestão.",
  ALTERAR_PAPEIS: "Você não pode alterar os próprios papéis.",
  INATIVAR: "Você não pode inativar a própria conta.",
  REATIVAR: "Você não pode reativar a própria conta.",
};

export function isPapelAtribuivel(papel: unknown): papel is Perfil {
  return PAPEIS_ATRIBUIVEIS.includes(papel as Perfil);
}

export function parsePapeisAtribuiveis(papeis: unknown): Perfil[] {
  if (!Array.isArray(papeis)) {
    throw new Error("Informe os papéis da conta.");
  }

  if (papeis.some((papel) => PAPEIS_PRESERVADOS.includes(papel as Perfil))) {
    throw new Error(
      "Administrador da Igreja e Administrador do Sistema não podem ser atribuídos nesta gestão.",
    );
  }

  if (!papeis.every(isPapelAtribuivel)) {
    throw new Error("Há um papel que não pode ser atribuído.");
  }

  return PAPEIS_ATRIBUIVEIS.filter((papel) => papeis.includes(papel));
}

/** Substitui só os papéis atribuíveis; os demais da conta são conservados. */
export function combinarPapeis(
  atuais: readonly string[],
  atribuiveis: readonly Perfil[],
): string[] {
  const desejados: readonly string[] = atribuiveis;
  const mantidos = atuais.filter(
    (papel) => !isPapelAtribuivel(papel) || desejados.includes(papel),
  );

  return mantidos
    .concat(desejados.filter((papel) => !mantidos.includes(papel)))
    .filter((papel, indice, lista) => lista.indexOf(papel) === indice);
}

export function possuiPapel(papeis: readonly string[]): boolean {
  const conhecidos: string[] = Object.values(Perfil);
  return papeis.some((papel) => conhecidos.includes(papel));
}

/** INV-USR-01: conta ativa precisa de ao menos um papel. */
export function exigirPapelEmContaAtiva(
  ativo: boolean,
  papeis: readonly string[],
): void {
  if (ativo && !possuiPapel(papeis)) {
    throw new Error("Uma conta ativa precisa ter ao menos um papel.");
  }
}

export function exigirPapelParaAtivar(papeis: readonly string[]): void {
  if (!possuiPapel(papeis)) {
    throw new Error("Atribua ao menos um papel antes de reativar a conta.");
  }
}

export function exigirOutraConta(
  solicitanteId: string,
  contaId: string,
  operacao: OperacaoConta,
): void {
  if (solicitanteId.toLowerCase() === contaId.toLowerCase()) {
    throw new Error(RECUSA_PROPRIA_CONTA[operacao]);
  }
}

export function isContaGestora(acesso: AcessoConta): boolean {
  return (
    acesso.ativo &&
    SECRETARIA_ROLES.some((papel) => acesso.perfis.includes(papel))
  );
}

export function exigirContaGestora(acessos: readonly AcessoConta[]): void {
  if (!acessos.some(isContaGestora)) {
    throw new Error(
      "A igreja precisa manter ao menos uma conta ativa com papel Secretaria ou Administrador da Igreja.",
    );
  }
}

/** Valida o conjunto de contas como ficaria depois da alteração. */
export function exigirContinuidadeDaGestao(
  acessos: readonly AcessoConta[],
  alterado: AcessoConta,
): void {
  exigirContaGestora(
    acessos
      .filter((acesso) => acesso.userId !== alterado.userId)
      .concat(alterado),
  );
}
