/**
 * MutationTreeTab.tsx — Improved for Split Layout
 * Bigger nodes, better contrast, clean rendering
 */
import React, { useMemo, useCallback } from 'react';
import ReactFlow, {
  Background, Controls, MiniMap, BackgroundVariant,
  type Node, type Edge, type NodeProps,
  Handle, Position, MarkerType, ReactFlowProvider,
} from 'reactflow';
import dagre from 'dagre';
import 'reactflow/dist/style.css';
import { motion } from 'framer-motion';
import { useStore } from '@/store';
import { BASE_COLORS } from '@/utils/analysis';
import type { FlowNodeData, Base, MutationType } from '@/types';

const NODE_W = 180;
const NODE_H = 85;

// ── Dagre Layout ─────────────────────────────────────────────────────────────
function layoutGraph(nodes: Node[], edges: Edge[]) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ 
    rankdir: 'TB', 
    nodesep: 40, 
    ranksep: 70, 
    marginx: 40, 
    marginy: 40 
  });

  nodes.forEach(n => g.setNode(n.id, { width: NODE_W, height: NODE_H }));
  edges.forEach(e => g.setEdge(e.source, e.target));

  dagre.layout(g);

  return {
    nodes: nodes.map(n => {
      const { x, y } = g.node(n.id);
      return { ...n, position: { x: x - NODE_W / 2, y: y - NODE_H / 2 } };
    }),
    edges,
  };
}

const TYPE_COLOR: Record<MutationType, string> = {
  substitution: '#00f5ff',
  insertion:    '#00ff88',
  deletion:     '#ff4d6d',
};

// ── Custom Node (Bigger & Clearer) ───────────────────────────────────────────
const MutNode: React.FC<NodeProps<FlowNodeData>> = ({ data, selected }) => {
  const isActive = data.isSelected || selected;
  const border = data.isStart ? '#00f5ff' : data.isTarget ? '#bf5fff' : data.isOnPath ? '#00ff88' : 'rgba(255,255,255,0.15)';

  return (
    <motion.div
      className="relative rounded-2xl cursor-pointer select-none overflow-hidden shadow-2xl border-2"
      style={{
        width: NODE_W,
        height: NODE_H,
        borderColor: border,
        background: isActive ? 'rgba(0,245,255,0.15)' : data.isOnPath ? 'rgba(0,255,136,0.08)' : 'rgba(15,23,42,0.95)',
        boxShadow: isActive ? '0 0 30px #00f5ff99' : data.isOnPath ? '0 0 20px #00ff8899' : 'none',
      }}
      whileHover={{ scale: 1.08 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />

      {/* Sequence */}
      <div className="flex justify-center items-center h-12 px-3 gap-1 mt-3">
        {data.sequence.split('').map((b, i) => (
          <span
            key={i}
            className="text-xl font-mono font-bold tracking-widest"
            style={{ color: BASE_COLORS[b as Base] }}
          >
            {b}
          </span>
        ))}
      </div>

      {/* Mutation Info */}
      {data.mutation && (
        <div className="absolute bottom-2 left-0 right-0 text-center">
          <div className="inline-block text-xs font-mono px-3 py-1 rounded-full bg-black/70"
               style={{ color: TYPE_COLOR[data.mutationType || 'substitution'] }}>
            {data.mutation}
          </div>
        </div>
      )}

      <div className="absolute bottom-1.5 left-2 text-[10px] font-mono opacity-50">#{data.stepIndex}</div>
    </motion.div>
  );
};

const nodeTypes = { mutationNode: MutNode };

// ── Flow Inner ───────────────────────────────────────────────────────────────
const FlowInner: React.FC<{ onStepSelect?: (step: number) => void }> = ({ onStepSelect }) => {
  const { mutationPath, currentStep, setCurrentStep, selectedNodeId, setSelectedNodeId } = useStore();

  const onNodeClick = useCallback((_: any, node: Node) => {
    const idx = mutationPath?.nodes.findIndex(n => n.id === node.id) ?? -1;
    if (idx >= 0) {
      setCurrentStep(idx);
      setSelectedNodeId(node.id);
      onStepSelect?.(idx);
    }
  }, [mutationPath, setCurrentStep, setSelectedNodeId, onStepSelect]);

  const { nodes, edges } = useMemo(() => {
    if (!mutationPath) return { nodes: [], edges: [] };

    const rawNodes: Node<FlowNodeData>[] = mutationPath.nodes.map((n, idx) => ({
      id: n.id,
      type: 'mutationNode',
      position: { x: 0, y: 0 },
      data: {
        sequence: n.sequence.join(''),
        mutation: n.mutation?.label,
        mutationType: n.mutation?.type,
        isStart: idx === 0,
        isTarget: idx === mutationPath.nodes.length - 1,
        isOnPath: true,
        isSelected: idx === currentStep,
        stepIndex: idx,
        depth: n.depth ?? idx,
      },
    }));

    const rawEdges: Edge[] = mutationPath.nodes.slice(1).map((n, i) => ({
      id: `${mutationPath.nodes[i].id}-${n.id}`,
      source: mutationPath.nodes[i].id,
      target: n.id,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#67e8f9', strokeWidth: 3, opacity: 0.85 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#67e8f9' },
    }));

    return layoutGraph(rawNodes, rawEdges);
  }, [mutationPath, currentStep]);

  if (!mutationPath) {
    return (
      <div className="h-full flex items-center justify-center text-white/40 text-center px-8">
        No path yet.<br />Click "Find Shortest Path" in the top bar
      </div>
    );
  }

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodeClick={onNodeClick}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      minZoom={0.3}
      maxZoom={2.5}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#ffffff15" />
      <Controls position="bottom-left" />
      <MiniMap position="bottom-right" />
    </ReactFlow>
  );
};

// ── Exported Component ───────────────────────────────────────────────────────
export const MutationTreeTab: React.FC<{
  onStepSelect?: (step: number) => void;
  currentStep?: number;
}> = ({ onStepSelect }) => {
  return (
    <div className="h-full w-full overflow-hidden relative">
      <ReactFlowProvider>
        <FlowInner onStepSelect={onStepSelect} />
      </ReactFlowProvider>
    </div>
  );
};