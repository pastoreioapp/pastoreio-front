const PERFIL_LABELS: Record<string, string> = {
    ADMINISTRADOR_SISTEMA: "Administrador do Sistema",
    ADMINISTRADOR_IGREJA: "Administrador da Igreja",
    SECRETARIA: "Secretaria",
    LIDER_CELULA: "Líder de Célula",
    AUXILIAR_CELULA: "Auxiliar de Célula",
    MEMBRO: "Membro",
};

export function getPerfilLabel(perfis: readonly string[] | undefined): string {
    if (!perfis || perfis.length === 0) return "Perfil desconhecido";
    return PERFIL_LABELS[perfis[0]] ?? "";
}
