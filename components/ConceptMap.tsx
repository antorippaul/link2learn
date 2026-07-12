"use client";

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  type NodeProps,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
  MarkerType,
  ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import type { ConceptNode as L2LNode } from "@/lib/types";
import { ExternalLink } from "lucide-react";

interface ConceptMapProps {
  nodes: L2LNode[];
  edges: { id: string; source: string; target: string; animated: boolean }[];
  onNodeClick: (id: string) => void;
}

// Custom node component for React Flow
function L2LFlowNode({ data, selected }: NodeProps) {
  const d = data as {
    label: string;
    description: string;
    links: string[];
  };
  return (
    <div className={`l2l-node ${selected ? "selected" : ""}`}>
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#8b5cf6", borderColor: "#0f172a", width: 7, height: 7 }}
      />
      <div className="text-[9px] uppercase tracking-wider text-blue-300 font-semibold mb-1.5">
        Concept
      </div>
      <div className="text-sm font-semibold text-slate-50 leading-snug">
        {d.label}
      </div>
      <div className="mt-1.5 text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
        {d.description}
      </div>
      {d.links?.length > 0 && (
        <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-blue-300">
          <ExternalLink className="h-3 w-3" />
          <span>{d.links.length} link{d.links.length === 1 ? "" : "s"}</span>
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#8b5cf6", borderColor: "#0f172a", width: 7, height: 7 }}
      />
    </div>
  );
}

const nodeTypes = { l2l: L2LFlowNode };

function ConceptMapInner({ nodes, edges, onNodeClick }: ConceptMapProps) {
  const rfNodes: Node[] = useMemo(
    () =>
      nodes.map((n) => ({
        id: n.id,
        type: "l2l",
        position: { x: n.x, y: n.y },
        data: {
          label: n.label,
          description: n.description,
          links: n.links,
        },
        selected: false,
      })),
    [nodes]
  );

  const rfEdges: Edge[] = useMemo(
    () =>
      edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        animated: e.animated,
        type: "smoothstep",
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 12,
          height: 12,
          color: "rgba(139, 92, 246, 0.8)",
        },
        style: {
          stroke: "rgba(139, 92, 246, 0.5)",
          strokeWidth: 2,
        },
      })),
    [edges]
  );

  const [, , onNodesChange] = useNodesState(rfNodes);
  const [, , onEdgesChange] = useEdgesState(rfEdges);

  const handleNodeClick = useCallback(
    (_evt: React.MouseEvent, node: Node) => {
      onNodeClick(node.id);
    },
    [onNodeClick]
  );

  return (
    <div className="relative w-full h-full">
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2, maxZoom: 1.2, minZoom: 0.3 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        nodesConnectable={false}
        elementsSelectable
        defaultEdgeOptions={{ type: "smoothstep" }}
      >
        <Background gap={24} size={1} color="rgba(148, 163, 184, 0.15)" />
        <Controls position="bottom-right" showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={() => "rgba(139, 92, 246, 0.7)"}
          nodeStrokeColor="rgba(59, 130, 246, 0.8)"
          maskColor="rgba(15, 23, 42, 0.8)"
          position="top-right"
        />
      </ReactFlow>
    </div>
  );
}

export default function ConceptMap(props: ConceptMapProps) {
  return (
    <div className="relative w-full h-full">
      {/* Stats overlay */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/90 border border-slate-700 text-slate-300 text-xs font-medium shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
          {props.nodes.length} concepts · {props.edges.length} connections
        </span>
      </div>

      <ReactFlowProvider>
        <ConceptMapInner {...props} />
      </ReactFlowProvider>
    </div>
  );
}