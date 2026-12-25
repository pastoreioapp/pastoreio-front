import type { AuthError, SupabaseClient } from "@supabase/supabase-js";
import { digitosTelefoneAuth, type ContaAuth } from "../domain/conta-usuario";
import { toAtributosConta, toContaAuth } from "./conta-auth.mapper";
import type { AlteracaoContaAuth, NovaContaAuth } from "./conta-auth.types";

const TAMANHO_PAGINA = 200;
const DURACAO_BLOQUEIO = "876000h";

function toErroConta(error: AuthError): Error {
  if (error.code === "email_exists") {
    return new Error("Já existe uma conta com este e-mail.");
  }

  if (error.code === "phone_exists") {
    return new Error("Já existe uma conta com este telefone.");
  }

  return new Error(`Erro na conta de acesso: ${error.message}`);
}

/** Contas da Auth. Exige o client administrativo (chave de serviço). */
export class ContaAuthRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async findAll(): Promise<ContaAuth[]> {
    const contas: ContaAuth[] = [];
    const lidas: Record<string, boolean> = {};

    // Avança até a página sem contas novas, sem depender do limite do servidor.
    for (let page = 1; ; page += 1) {
      const { data, error } = await this.supabase.auth.admin.listUsers({
        page,
        perPage: TAMANHO_PAGINA,
      });

      if (error) throw toErroConta(error);

      const novas = data.users.filter((user) => !lidas[user.id]);
      if (novas.length === 0) return contas;

      novas.forEach((user) => {
        lidas[user.id] = true;
        contas.push(toContaAuth(user));
      });
    }
  }

  async findById(id: string): Promise<ContaAuth | null> {
    const { data, error } = await this.supabase.auth.admin.getUserById(id);

    if (error) {
      if (error.status === 404) return null;
      throw toErroConta(error);
    }

    return data.user ? toContaAuth(data.user) : null;
  }

  async findByEmail(email: string): Promise<ContaAuth | null> {
    const alvo = email.trim().toLowerCase();

    for (let page = 1; ; page += 1) {
      const { data, error } = await this.supabase.auth.admin.listUsers({
        page,
        perPage: TAMANHO_PAGINA,
      });

      if (error) throw toErroConta(error);
      if (data.users.length === 0) return null;

      for (const user of data.users) {
        const userEmail = user.email?.trim().toLowerCase();
        if (userEmail && userEmail === alvo) {
          return toContaAuth(user);
        }
      }

      if (data.users.length < TAMANHO_PAGINA) return null;
    }
  }

  async findByTelefone(telefone: string): Promise<ContaAuth | null> {
    const alvo = digitosTelefoneAuth(telefone);

    for (let page = 1; ; page += 1) {
      const { data, error } = await this.supabase.auth.admin.listUsers({
        page,
        perPage: TAMANHO_PAGINA,
      });

      if (error) throw toErroConta(error);
      if (data.users.length === 0) return null;

      for (const user of data.users) {
        if (user.phone && digitosTelefoneAuth(user.phone) === alvo) {
          return toContaAuth(user);
        }
      }

      if (data.users.length < TAMANHO_PAGINA) return null;
    }
  }

  async create(dados: NovaContaAuth): Promise<ContaAuth> {
    const { data, error } = await this.supabase.auth.admin.createUser({
      ...toAtributosConta(dados),
      password: dados.senha,
    });

    if (error) throw toErroConta(error);
    if (!data.user) throw new Error("A conta de acesso não foi criada.");

    return toContaAuth(data.user);
  }

  async update(id: string, dados: AlteracaoContaAuth): Promise<ContaAuth> {
    const { data, error } = await this.supabase.auth.admin.updateUserById(
      id,
      toAtributosConta(dados),
    );

    if (error) throw toErroConta(error);
    if (!data.user) throw new Error("Conta não encontrada.");

    return toContaAuth(data.user);
  }

  async bloquear(id: string): Promise<void> {
    const { error } = await this.supabase.auth.admin.updateUserById(id, {
      ban_duration: DURACAO_BLOQUEIO,
    });

    if (error) throw toErroConta(error);
  }

  async desbloquear(id: string): Promise<void> {
    const { error } = await this.supabase.auth.admin.updateUserById(id, {
      ban_duration: "none",
    });

    if (error) throw toErroConta(error);
  }

  /** Usado só para compensar uma conta recém-criada. */
  async delete(id: string): Promise<void> {
    const { error } = await this.supabase.auth.admin.deleteUser(id);
    if (error) throw toErroConta(error);
  }
}
