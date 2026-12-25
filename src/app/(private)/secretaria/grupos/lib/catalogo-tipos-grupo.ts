import type {
  GruposApresentacaoDto,
  TipoGrupoCatalogoItemDto,
} from "@/modules/celulas/application/dtos";
import type { TipoGrupo } from "@/modules/celulas/domain/tipo-grupo";

export function itemCatalogoTipo(
  apresentacao: GruposApresentacaoDto,
  tipo: TipoGrupo,
): TipoGrupoCatalogoItemDto | undefined {
  return apresentacao.catalogoTiposGrupo.find((item) => item.tipo === tipo);
}

export function proximoTipoFilhoNoCatalogo(
  apresentacao: GruposApresentacaoDto,
  tipoPai: TipoGrupo,
): TipoGrupo | null {
  const indice = apresentacao.catalogoTiposGrupo.findIndex(
    (item) => item.tipo === tipoPai,
  );
  if (indice < 0 || indice >= apresentacao.catalogoTiposGrupo.length - 1) {
    return null;
  }
  return apresentacao.catalogoTiposGrupo[indice + 1].tipo;
}