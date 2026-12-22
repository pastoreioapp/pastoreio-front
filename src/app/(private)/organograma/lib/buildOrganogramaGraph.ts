import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import type { Edge, Node } from "reactflow";
import { GAP_Y, calculateLevelPosition, getLevelRowCount } from "./layout";
import type { OrganogramaNodeData, OrganogramaPessoa, OrganogramaRole } from "./types";

type OrganogramaNode = Node<OrganogramaNodeData>;
type OrganogramaEdge = Edge;
const ROLE_ORDER: OrganogramaRole[] = [
    PapelCelula.LIDER_CELULA,
    PapelCelula.AUXILIAR_CELULA,
    PapelCelula.MEMBRO,
    PapelCelula.VISITANTE,
];

function buildLevelNodes(
    pessoas: OrganogramaPessoa[],
    levelBaseY: number,
    columnsPerLine: number
): OrganogramaNode[] {
    return pessoas.map<OrganogramaNode>((pessoa, index) => ({
        id: pessoa.id.toString(),
        type: "pessoa",
        position: calculateLevelPosition(
            index,
            pessoas.length,
            levelBaseY,
            columnsPerLine
        ),
        data: {
            label: pessoa.nome,
            tags: pessoa.tags,
            foto: pessoa.foto,
            role: pessoa.role,
            hierarchyLevel: pessoa.hierarchyLevel,
            isLeader: pessoa.isLeader,
            isAuxiliar: pessoa.isAuxiliar,
            isMembro: pessoa.isMembro,
            isVisitante: pessoa.isVisitante,
        },
    }));
}

function buildLevelEdges(
    sourceLevel: OrganogramaPessoa[],
    targetLevel: OrganogramaPessoa[]
): OrganogramaEdge[] {
    return targetLevel.flatMap<OrganogramaEdge>((target) =>
        sourceLevel.map((source) => ({
            id: `${source.id}-${target.id}`,
            source: source.id.toString(),
            target: target.id.toString(),
            type: "smoothstep",
        }))
    );
}

export function buildOrganogramaGraph(
    pessoas: OrganogramaPessoa[],
    columnsPerLine: number
): {
    nodes: OrganogramaNode[];
    edges: OrganogramaEdge[];
} {
    const pessoasPorRole = ROLE_ORDER.reduce<Record<OrganogramaRole, OrganogramaPessoa[]>>(
        (acc, role) => {
            acc[role] = pessoas.filter((pessoa) => pessoa.role === role);
            return acc;
        },
        {
            [PapelCelula.LIDER_CELULA]: [],
            [PapelCelula.AUXILIAR_CELULA]: [],
            [PapelCelula.MEMBRO]: [],
            [PapelCelula.VISITANTE]: [],
        }
    );

    let currentLevelBaseY = 0;
    const nodes = ROLE_ORDER.flatMap((role) => {
        const pessoasDoNivel = pessoasPorRole[role];
        const nodesDoNivel = buildLevelNodes(
            pessoasDoNivel,
            currentLevelBaseY,
            columnsPerLine
        );

        currentLevelBaseY +=
            getLevelRowCount(pessoasDoNivel.length, columnsPerLine) * GAP_Y;

        return nodesDoNivel;
    });

    // Níveis vazios são ignorados para que a hierarquia continue conectada.
    const niveisPreenchidos = ROLE_ORDER.map((role) => pessoasPorRole[role]).filter(
        (nivel) => nivel.length > 0
    );
    const edges = niveisPreenchidos
        .slice(1)
        .flatMap((nivel, index) => buildLevelEdges(niveisPreenchidos[index], nivel));

    return {
        nodes,
        edges,
    };
}
