import type { AdminUserAttributes, User } from "@supabase/supabase-js";
import type { ContaAuth } from "../domain/conta-usuario";
import type { AlteracaoContaAuth } from "./conta-auth.types";

export function toContaAuth(user: User): ContaAuth {
  return {
    id: user.id,
    nome: user.user_metadata?.full_name || user.user_metadata?.name || "",
    email: user.email ?? "",
    telefone: user.phone ?? "",
  };
}

/** Contato informado pela Secretaria já nasce confirmado. */
export function toAtributosConta(
  dados: AlteracaoContaAuth,
): AdminUserAttributes {
  const atributos: AdminUserAttributes = {};

  if (dados.nome) {
    atributos.user_metadata = { full_name: dados.nome, name: dados.nome };
  }

  if (dados.email) {
    atributos.email = dados.email;
    atributos.email_confirm = true;
  }

  if (dados.telefone) {
    atributos.phone = dados.telefone;
    atributos.phone_confirm = true;
  }

  return atributos;
}
