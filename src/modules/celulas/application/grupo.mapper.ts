import type { Grupo } from "../domain/grupo";
import type { NoGrupo } from "../domain/hierarquia-grupo";
import {
  ROTULO_TIPO_GRUPO,
  TIPOS_GRUPO,
  TIPO_GRUPO_SUPERIOR,
  TipoGrupo,
} from "../domain/tipo-grupo";
import { ROTULO_STATUS_CELULA } from "../domain/status-celula";
import type {
  CelulaListItemDto,
  GrupoEstruturaDto,
  GrupoListItemDto,
  GruposApresentacaoDto,
} from "./dtos";

export function buildGruposApresentacaoDto(): GruposApresentacaoDto {
  return {
    catalogoTiposGrupo: TIPOS_GRUPO.map((tipo) => {
      const superiorImediato = TIPO_GRUPO_SUPERIOR[tipo];
      return {
        tipo,
        rotulo: ROTULO_TIPO_GRUPO[tipo],
        superiorImediato,
        superiorRotulo: superiorImediato
          ? ROTULO_TIPO_GRUPO[superiorImediato]
          : null,
      };
    }),
    tipoGrupoTopo: TipoGrupo.SEDE,
    tipoGrupoMaisEspecifico: TipoGrupo.SETOR,
  };
}

export function enriquecerCelulaParaGrupos(celula: CelulaListItemDto): CelulaListItemDto {
  return {
    ...celula,
    statusRotulo: ROTULO_STATUS_CELULA[celula.status],
  };
}

export function toGrupoEstruturaDto(
  no: NoGrupo<CelulaListItemDto>,
): GrupoEstruturaDto {
  return {
    id: no.id,
    nome: no.nome,
    tipo: no.tipo,
    tipoRotulo: ROTULO_TIPO_GRUPO[no.tipo],
    permiteSubgrupo: no.tipo !== TipoGrupo.SETOR,
    grupoPai: no.grupoPai,
    subgrupos: no.subgrupos.map(toGrupoEstruturaDto),
    celulas: no.celulas.map(enriquecerCelulaParaGrupos),
  };
}

export function toGrupoListItemDto(
  grupo: Grupo,
  gruposPorId: ReadonlyMap<number, Grupo>,
): GrupoListItemDto {
  const nomes = [grupo.nome];
  const visitados = new Set([grupo.id]);
  let superior = grupo.grupoPai;
  while (superior !== null && !visitados.has(superior)) {
    const pai = gruposPorId.get(superior);
    if (!pai) break;
    visitados.add(superior);
    nomes.push(pai.nome);
    superior = pai.grupoPai;
  }
  return {
    id: grupo.id,
    nome: grupo.nome,
    tipo: grupo.tipo,
    tipoRotulo: ROTULO_TIPO_GRUPO[grupo.tipo],
    grupoPai: grupo.grupoPai,
    caminho: nomes.reverse().join(" › "),
  };
}
