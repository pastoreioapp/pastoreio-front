"use client";

import { useCallback, useEffect, useRef } from "react";
import { getNodesBounds, getViewportForBounds } from "reactflow";
import type { Node, ReactFlowInstance } from "reactflow";
import type { OrganogramaGrupoNodeData } from "../lib/buildOrganogramaGruposGraph";

const FIT_PADDING = 0.2;
const TOP_PADDING = 24;
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 1;

export function useOrganogramaGruposViewport(
  nodes: Node<OrganogramaGrupoNodeData>[],
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reactFlowRef = useRef<ReactFlowInstance | null>(null);

  const alinharViewport = useCallback(() => {
    const instancia = reactFlowRef.current;
    const container = containerRef.current;

    if (!instancia || !container || !instancia.viewportInitialized) return;

    const renderizados = instancia.getNodes();
    if (renderizados.length === 0) return;

    const bounds = getNodesBounds(renderizados);
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width <= 0 || height <= 0) return;

    const viewport = getViewportForBounds(
      bounds,
      width,
      height,
      MIN_ZOOM,
      MAX_ZOOM,
      FIT_PADDING,
    );

    const centeredX =
      (width - bounds.width * viewport.zoom) / 2 - bounds.x * viewport.zoom;
    const topAlignedY = TOP_PADDING - bounds.y * viewport.zoom;

    instancia.setViewport(
      { x: centeredX, y: topAlignedY, zoom: viewport.zoom },
      { duration: 0 },
    );
  }, []);

  useEffect(() => {
    if (nodes.length === 0) return;

    const frameId = window.requestAnimationFrame(alinharViewport);
    const handleResize = () => alinharViewport();
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [alinharViewport, nodes]);

  const handleInit = useCallback(
    (instancia: ReactFlowInstance) => {
      reactFlowRef.current = instancia;
      alinharViewport();
    },
    [alinharViewport],
  );

  return { containerRef, handleInit };
}