"use client";

import dynamic from "next/dynamic";
import { Background, Controls, MarkerType, ReactFlowProvider } from "reactflow";
import type { Edge, Node, NodeTypes } from "reactflow";
import "reactflow/dist/style.css";
import type { OrganogramaGrupoNodeData } from "../lib/buildOrganogramaGruposGraph";
import { CelulaOrganogramaNode } from "./CelulaOrganogramaNode";
import { GrupoOrganogramaNode } from "./GrupoOrganogramaNode";
import { useOrganogramaGruposViewport } from "../hooks/useOrganogramaGruposViewport";
import { theme } from "@/ui/utils/theme";

const ReactFlow = dynamic(
  () => import("reactflow").then((mod) => mod.default),
  { ssr: false },
);

const nodeTypes: NodeTypes = {
  grupoOrganograma: GrupoOrganogramaNode,
  celulaGrupo: CelulaOrganogramaNode,
};

type Props = {
  nodes: Node<OrganogramaGrupoNodeData>[];
  edges: Edge[];
  onGrupoClick?: (grupoId: number) => void;
  onCelulaClick?: (celulaId: number) => void;
};

export function OrganogramaGruposFlow({
  nodes,
  edges,
  onGrupoClick,
  onCelulaClick,
}: Props) {
  const { containerRef, handleInit } = useOrganogramaGruposViewport(nodes);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100%", minHeight: 420, touchAction: "none" }}
    >
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onInit={handleInit}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable
          panOnDrag
          panOnScroll
          zoomOnScroll
          onNodeClick={(_, node) => {
            if (node.data.tipo === "grupo" && node.data.grupoId != null) {
              onGrupoClick?.(node.data.grupoId);
              return;
            }
            if (node.data.celulaId != null) {
              onCelulaClick?.(node.data.celulaId);
            }
          }}
          defaultEdgeOptions={{
            type: "smoothstep",
            animated: false,
            style: {
              strokeWidth: 2,
              stroke: theme.palette.border.connector,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 16,
              height: 16,
              color: theme.palette.border.connector,
            },
          }}
        >
          <Background gap={24} size={1} color={theme.palette.border.flow} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </ReactFlowProvider>
    </div>
  );
}