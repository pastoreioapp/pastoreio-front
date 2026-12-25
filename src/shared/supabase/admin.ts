/**
 * Cliente Supabase administrativo (chave de serviço). Somente servidor.
 *
 * Ignora RLS e acessa a API administrativa da Auth. Nunca importe este arquivo
 * em componentes, hooks ou qualquer código enviado ao browser, e só use depois
 * de verificar a autorização de quem pediu a operação.
 */
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("O cliente administrativo só pode ser usado no servidor.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Configuração do servidor incompleta: a gestão de usuários está indisponível.",
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
