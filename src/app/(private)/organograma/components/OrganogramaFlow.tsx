"use client";

import dynamic from "next/dynamic";
import { Background, Controls, MarkerType, ReactFlowProvider } from "reactflow";
import type { Edge, Node, NodeTypes } from "reactflow";
import "reactflow/dist/style.css";
import { PessoaNode } from "./PessoaNode";
import { useTopAlignedViewport } from "../hooks/useTopAlignedViewport";
import type { OrganogramaNodeData } from "../lib/types";
import { theme } from "@/ui/utils/theme";

const ReactFlow = dynamic(
    () => import("reactflow").then((mod) => mod.default),
    { ssr: false }
);

const nodeTypes: NodeTypes = {
    pessoa: PessoaNode,
};

type OrganogramaFlowProps = {
    nodes: Node<OrganogramaNodeData>[];
    edges: Edge[];
};

export function OrganogramaFlow({ nodes, edges }: OrganogramaFlowProps) {
    const { containerRef, handleInit } = useTopAlignedViewport(nodes);

    return (
        <div ref={containerRef} style={{ width: "100%", height: "100%" }}>
            <ReactFlowProvider>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    nodeTypes={nodeTypes}
                    onInit={handleInit}
                    nodesDraggable={true}
                    nodesConnectable={true}
                    elementsSelectable={true}
                    defaultEdgeOptions={{
                        type: "smoothstep",
                        animated: false,
                        style: {
                            strokeWidth: 2,
                            stroke: theme.palette.border.connector,
                        },
                        markerEnd: {
                            type: MarkerType.ArrowClosed,
                            width: 18,
                            height: 18,
                            color: theme.palette.border.connector,
                        },
                    }}
                >
                    <Background gap={24} size={1} color={theme.palette.border.flow} />
                    <Controls />
                </ReactFlow>
            </ReactFlowProvider>
        </div>
    );
}
