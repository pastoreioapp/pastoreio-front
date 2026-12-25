import type {
  CelulaListItemDto,
  EstruturaGruposDto,
  GrupoEstruturaDto,
} from "@/modules/celulas/application/dtos";

export const LARGURA_CARTAO_GRUPO = 220;
export const ALTURA_CARTAO_GRUPO = 76;
export const LARGURA_CARTAO_CELULA = 200;
export const ALTURA_CARTAO_CELULA = 64;
export const ESPACO_HORIZONTAL_RAMO = 48;
export const ESPACO_VERTICAL_NIVEL = 88;
export const ESPACO_ENTRE_CELULAS = 16;
export const ESPACO_BLOCO_SEM_GRUPO = 120;

export type TipoNoLayout = "grupo" | "celula" | "titulo-sem-grupo";

export type NoLayoutOrganograma = {
  id: string;
  tipo: TipoNoLayout;
  grupoId?: number;
  celulaId?: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ArestaLayoutOrganograma = {
  source: string;
  target: string;
};

export type LayoutOrganogramaGruposResultado = {
  nos: NoLayoutOrganograma[];
  arestas: ArestaLayoutOrganograma[];
};

function larguraSubarvore(grupo: GrupoEstruturaDto): number {
  const larguraFilhos = grupo.subgrupos.reduce((soma, filho, indice) => {
    const extra = indice > 0 ? ESPACO_HORIZONTAL_RAMO : 0;
    return soma + larguraSubarvore(filho) + extra;
  }, 0);
  const larguraCelulas = grupo.celulas.length > 0 ? LARGURA_CARTAO_CELULA : 0;
  return Math.max(larguraFilhos, larguraCelulas, LARGURA_CARTAO_GRUPO);
}

function alturaSubarvore(grupo: GrupoEstruturaDto): number {
  const abaixoGrupo = ESPACO_VERTICAL_NIVEL;
  const alturaFilhos =
    grupo.subgrupos.length > 0
      ? Math.max(...grupo.subgrupos.map((filho) => alturaSubarvore(filho)))
      : 0;
  const alturaCelulas =
    grupo.celulas.length > 0
      ? grupo.celulas.length * ALTURA_CARTAO_CELULA +
        (grupo.celulas.length - 1) * ESPACO_ENTRE_CELULAS
      : 0;

  if (grupo.subgrupos.length === 0) {
    return ALTURA_CARTAO_GRUPO + (alturaCelulas > 0 ? abaixoGrupo + alturaCelulas : 0);
  }

  const filhosComCelulas = Math.max(alturaFilhos, alturaCelulas);
  return ALTURA_CARTAO_GRUPO + abaixoGrupo + filhosComCelulas;
}

type AcumuladorLayout = {
  nos: NoLayoutOrganograma[];
  arestas: ArestaLayoutOrganograma[];
};

function posicionarGrupo(
  grupo: GrupoEstruturaDto,
  origemX: number,
  origemY: number,
  acumulador: AcumuladorLayout,
): number {
  const largura = larguraSubarvore(grupo);
  const grupoX = origemX + largura / 2 - LARGURA_CARTAO_GRUPO / 2;
  const idGrupo = `grupo-${grupo.id}`;

  acumulador.nos.push({
    id: idGrupo,
    tipo: "grupo",
    grupoId: grupo.id,
    x: grupoX,
    y: origemY,
    width: LARGURA_CARTAO_GRUPO,
    height: ALTURA_CARTAO_GRUPO,
  });

  let baseInferior = origemY + ALTURA_CARTAO_GRUPO;
  const yFilhos = origemY + ALTURA_CARTAO_GRUPO + ESPACO_VERTICAL_NIVEL;

  if (grupo.subgrupos.length > 0) {
    let cursorX = origemX;
    for (const filho of grupo.subgrupos) {
      const larguraFilho = larguraSubarvore(filho);
      const inferiorFilho = posicionarGrupo(filho, cursorX, yFilhos, acumulador);
      acumulador.arestas.push({ source: idGrupo, target: `grupo-${filho.id}` });
      baseInferior = Math.max(baseInferior, inferiorFilho);
      cursorX += larguraFilho + ESPACO_HORIZONTAL_RAMO;
    }
  }

  let yCelula =
    grupo.subgrupos.length > 0
      ? baseInferior + ESPACO_VERTICAL_NIVEL
      : yFilhos;
  const xCelula = origemX + largura / 2 - LARGURA_CARTAO_CELULA / 2;

  for (const celula of grupo.celulas) {
    const idCelula = `celula-${celula.id}`;
    acumulador.nos.push({
      id: idCelula,
      tipo: "celula",
      celulaId: celula.id,
      x: xCelula,
      y: yCelula,
      width: LARGURA_CARTAO_CELULA,
      height: ALTURA_CARTAO_CELULA,
    });
    acumulador.arestas.push({ source: idGrupo, target: idCelula });
    yCelula += ALTURA_CARTAO_CELULA + ESPACO_ENTRE_CELULAS;
    baseInferior = Math.max(baseInferior, yCelula);
  }

  return Math.max(baseInferior, origemY + alturaSubarvore(grupo));
}

function posicionarCelulasSemGrupo(
  celulas: readonly CelulaListItemDto[],
  origemX: number,
  origemY: number,
  acumulador: AcumuladorLayout,
): number {
  if (celulas.length === 0) return origemX;

  const tituloId = "titulo-sem-grupo";
  acumulador.nos.push({
    id: tituloId,
    tipo: "titulo-sem-grupo",
    x: origemX,
    y: origemY,
    width: LARGURA_CARTAO_GRUPO,
    height: ALTURA_CARTAO_GRUPO,
  });

  let y = origemY + ALTURA_CARTAO_GRUPO + ESPACO_VERTICAL_NIVEL;
  const x = origemX + (LARGURA_CARTAO_GRUPO - LARGURA_CARTAO_CELULA) / 2;

  for (const celula of celulas) {
    acumulador.nos.push({
      id: `celula-${celula.id}`,
      tipo: "celula",
      celulaId: celula.id,
      x,
      y,
      width: LARGURA_CARTAO_CELULA,
      height: ALTURA_CARTAO_CELULA,
    });
    y += ALTURA_CARTAO_CELULA + ESPACO_ENTRE_CELULAS;
  }

  return origemX + LARGURA_CARTAO_GRUPO;
}

export function calcularLayoutOrganogramaGrupos(
  estrutura: EstruturaGruposDto,
): LayoutOrganogramaGruposResultado {
  const acumulador: AcumuladorLayout = { nos: [], arestas: [] };
  let cursorX = 0;
  const origemY = 0;

  for (const sede of estrutura.sedes) {
    const larguraSede = larguraSubarvore(sede);
    posicionarGrupo(sede, cursorX, origemY, acumulador);
    cursorX += larguraSede + ESPACO_BLOCO_SEM_GRUPO;
  }

  if (estrutura.celulasSemGrupo.length > 0) {
    posicionarCelulasSemGrupo(
      estrutura.celulasSemGrupo,
      cursorX,
      origemY,
      acumulador,
    );
  }

  return acumulador;
}

export function detectarSobreposicaoLayout(
  layout: LayoutOrganogramaGruposResultado,
): { a: string; b: string } | null {
  const nos = layout.nos;
  for (let i = 0; i < nos.length; i += 1) {
    for (let j = i + 1; j < nos.length; j += 1) {
      const a = nos[i];
      const b = nos[j];
      const sobrepoe =
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
      if (sobrepoe) return { a: a.id, b: b.id };
    }
  }
  return null;
}