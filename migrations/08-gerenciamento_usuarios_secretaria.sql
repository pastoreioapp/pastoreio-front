-- Status de acesso da conta. Somente estrutura: as contas existentes ficam ativas.
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS ativo boolean NOT NULL DEFAULT true;

COMMENT ON COLUMN public.user_profiles.ativo IS
  'Status de acesso da conta. false = inativa, não inicia sessão; o registro e os papéis são preservados.';
