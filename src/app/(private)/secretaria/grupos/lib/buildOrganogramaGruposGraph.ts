import type { Edge, Node } from "reactflow";
import type {
  CelulaListItemDto,
  EstruturaGruposDto,
  GrupoEstruturaDto,
} from "@/modules/celulas/application/dtos";
import type { StatusCelula } from "@/modules/celulas/domain/status-celula";
import {
  calcularLayoutOrganogramaGrupos,
  type NoLayoutOrganograma,
} from "./layoutOrganogramaGrupos";

export type OrganogramaGrupoNodeData = {
  label: string;
  subtitulo?: string;
  tipo: "grupo" | "celula" | "titulo-sem-grupo";
  grupoId?: number;
  celulaId?: number;
  status?: StatusCelula;
  lideres?: string;
};

type IndiceGrupo = Map<number, GrupoEstruturaDto>;
type IndiceCelula = Map<number, CelulaListItemDto>;

function indexarEstrutura(estrutura: EstruturaGruposDto): {
  grupos: IndiceGrupo;
  celulas: IndiceCelula;
} {
  const grupos: IndiceGrupo = new Map();
  const celulas: IndiceCelula = new Map();

  function visitarGrupo(grupo: GrupoEstruturaDto) {
    grupos.set(grupo.id, grupo);
    for (const celula of grupo.celulas) celulas.set(celula.id, celula);
    for (const filho of grupo.subgrupos) visitarGrupo(filho);
  }

  for (const sede of estrutura.sedes) visitarGrupo(sede);
  for (const celula of estrutura.celulasSemGrupo) celulas.set(celula.id, celula);

  return { grupos, celulas };
}

function rotuloLideres(celula: CelulaListItemDto): string {
  const nomes = (celula.lideres ?? [])
    .map((lider) => lider.nome)
    .filter((nome): nome is string => Boolean(nome?.trim()));
  if (nomes.length > 0) return nomes.join(", ");
  return celula.liderNome?.trim() || "—";
}

function dadosDoNo(
  no: NoLayoutOrganograma,
  grupos: IndiceGrupo,
  celulas: IndiceCelula,
): OrganogramaGrupoNodeData {
  if (no.tipo === "titulo-sem-grupo") {
    return {
      label: "Células sem grupo",
      tipo: "titulo-sem-grupo",
    };
  }

  if (no.tipo === "grupo" && no.grupoId != null) {
    const grupo = grupos.get(no.grupoId);
    return {
      label: grupo?.nome ?? `Grupo #${no.grupoId}`,
      subtitulo: grupo?.tipoRotulo,
      tipo: "grupo",
      grupoId: no.grupoId,
    };
  }

  if (no.celulaId != null) {
    const celula = celulas.get(no.celulaId);
    return {
      label: celula?.nome ?? `Célula #${no.celulaId}`,
      subtitulo: celula?.statusRotulo,
      tipo: "celula",
      celulaId: no.celulaId,
      status: celula?.status,
      lideres: celula ? rotuloLideres(celula) : undefined,
    };
  }

  return { label: "—", tipo: "celula" };
}

export function buildOrganogramaGruposGraph(estrutura: EstruturaGruposDto): {
  nodes: Node<OrganogramaGrupoNodeData>[];
  edges: Edge[];
} {
  const layout = calcularLayoutOrganogramaGrupos(estrutura);
  const { grupos, celulas } = indexarEstrutura(estrutura);

  const nodes: Node<OrganogramaGrupoNodeData>[] = layout.nos.map((no) => ({
    id: no.id,
    type: no.tipo === "celula" ? "celulaGrupo" : "grupoOrganograma",
    position: { x: no.x, y: no.y },
    data: dadosDoNo(no, grupos, celulas),
    draggable: false,
    selectable: true,
  }));

  const edges: Edge[] = layout.arestas.map((aresta) => ({
    id: `${aresta.source}-${aresta.target}`,
    source: aresta.source,
    target: aresta.target,
    type: "smoothstep",
  }));

  return { nodes, edges };
}