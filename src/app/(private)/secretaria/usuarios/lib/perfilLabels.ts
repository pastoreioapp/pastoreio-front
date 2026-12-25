import { Perfil } from "@/modules/controleacesso/domain/types";

export const PERFIL_ROTULO: Record<string, string> = {
  [Perfil.ADMINISTRADOR_SISTEMA]: "Administrador do Sistema",
  [Perfil.ADMINISTRADOR_IGREJA]: "Administrador da Igreja",
  [Perfil.SECRETARIA]: "Secretaria",
  [Perfil.LIDER_CELULA]: "Líder de Célula",
  [Perfil.AUXILIAR_CELULA]: "Auxiliar",
  [Perfil.MEMBRO]: "Membro",
};

export function rotuloPerfil(perfil: string): string {
  return PERFIL_ROTULO[perfil] ?? perfil;
}