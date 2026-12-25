import type { SupabaseClient } from "@supabase/supabase-js";
import type { AcessoConta } from "../domain/conta-usuario";
import { Perfil } from "../domain/types";

const TABLE = "user_profiles";
const COLUNAS_ACESSO = "user_id, profile, ativo";
const TAMANHO_PAGINA = 1000;

type UserProfileRow = {
  profile: string[] | null;
};

type AcessoContaRow = UserProfileRow & {
  user_id: string;
  ativo: boolean | null;
};

function toAcessoConta(row: AcessoContaRow): AcessoConta {
  return {
    userId: row.user_id,
    perfis: Array.isArray(row.profile) ? row.profile : [],
    ativo: row.ativo !== false,
  };
}

export class UserProfileRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async findProfiles(userId: string): Promise<string[]> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select("profile")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(`Erro ao buscar perfis do usuário: ${error.message}`);
    }

    const profileRow = data as UserProfileRow | null;
    if (profileRow?.profile && Array.isArray(profileRow.profile)) {
      return profileRow.profile;
    }

    return [];
  }

  async findAcesso(userId: string): Promise<AcessoConta | null> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select(COLUNAS_ACESSO)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(`Erro ao buscar o acesso da conta: ${error.message}`);
    }

    return data ? toAcessoConta(data as AcessoContaRow) : null;
  }

  async findAllAcessos(): Promise<AcessoConta[]> {
    const acessos: AcessoConta[] = [];

    // As regras de continuidade exigem todas as linhas, sem corte por limite.
    for (;;) {
      const { data, error } = await this.supabase
        .from(TABLE)
        .select(COLUNAS_ACESSO)
        .order("user_id")
        .range(acessos.length, acessos.length + TAMANHO_PAGINA - 1);

      if (error) {
        throw new Error(`Erro ao listar os acessos: ${error.message}`);
      }

      const rows = (data ?? []) as AcessoContaRow[];
      if (rows.length === 0) return acessos;

      acessos.push(...rows.map(toAcessoConta));
    }
  }

  /** Cadastro pela Secretaria: conta ativa só com os papéis informados. */
  async createAcesso(userId: string, perfis: string[]): Promise<void> {
    const { error } = await this.supabase
      .from(TABLE)
      .upsert(
        { user_id: userId, profile: perfis, ativo: true },
        { onConflict: "user_id" },
      );

    if (error) {
      throw new Error(`Erro ao gravar os papéis da conta: ${error.message}`);
    }
  }

  /** Grava os papéis sem tocar no status de acesso. */
  async savePerfis(userId: string, perfis: string[]): Promise<void> {
    const { error } = await this.supabase
      .from(TABLE)
      .upsert(
        { user_id: userId, profile: perfis },
        { onConflict: "user_id" },
      );

    if (error) {
      throw new Error(`Erro ao gravar os papéis da conta: ${error.message}`);
    }
  }

  /**
   * Grava o status sem tocar nos papéis. `perfisSeAusente` só vale para conta
   * sem linha, para o padrão da tabela não conceder Membro.
   */
  async saveAtivo(
    userId: string,
    ativo: boolean,
    perfisSeAusente: string[],
  ): Promise<void> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .update({ ativo })
      .eq("user_id", userId)
      .select("user_id");

    if (error) {
      throw new Error(`Erro ao gravar o status da conta: ${error.message}`);
    }

    if (data && data.length > 0) return;

    const { error: insertError } = await this.supabase
      .from(TABLE)
      .insert({ user_id: userId, profile: perfisSeAusente, ativo });

    if (insertError) {
      throw new Error(
        `Erro ao gravar o status da conta: ${insertError.message}`,
      );
    }
  }

  async findOrCreateProfiles(userId: string): Promise<string[]> {
    const profiles = await this.findProfiles(userId);
    if (profiles.length > 0) {
      return profiles;
    }

    const defaultProfiles = [Perfil.MEMBRO];

    const { error: insertError } = await this.supabase.from(TABLE).upsert(
      {
        user_id: userId,
        profile: defaultProfiles,
      },
      { onConflict: "user_id" }
    );

    if (insertError) {
      throw new Error(`Erro ao criar perfil do usuário: ${insertError.message}`);
    }

    return defaultProfiles;
  }
}
