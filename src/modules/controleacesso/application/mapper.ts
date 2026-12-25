import type { AcessoConta, ContaAuth } from "../domain/conta-usuario";
import type { ContaUsuarioDto } from "./dtos";

export function toContaUsuarioDto(
  conta: ContaAuth,
  acesso: AcessoConta,
  solicitanteId: string,
): ContaUsuarioDto {
  return {
    id: conta.id,
    nome: conta.nome,
    email: conta.email,
    telefone: conta.telefone,
    perfis: acesso.perfis,
    ativo: acesso.ativo,
    propriaConta: conta.id === solicitanteId,
  };
}
