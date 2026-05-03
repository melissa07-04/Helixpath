// ─── DNA Types ───────────────────────────────────────────────────────────────

/** Valid DNA bases */
export type Base = 'A' | 'T' | 'C' | 'G';

/** A DNA sequence as an array of bases */
export type Sequence = Base[];

/** Mutation type */
export type MutationType = 'substitution' | 'insertion' | 'deletion';

/** A single mutation operation */
export interface Mutation {
  type: MutationType;
  position: number;
  from?: Base;
  to?: Base;
  label: string;
}

/** A node in the BFS mutation graph */
export interface MutationNode {
  id: string;
  sequence: Sequence;
  mutation?: Mutation;
  parent?: string;
  depth: number;
}

/** The shortest path found by BFS */
export interface MutationPath {
  nodes: MutationNode[];
  mutations: Mutation[];
  totalSteps: number;
}

// ─── Analysis Types ───────────────────────────────────────────────────────────

export interface SequenceMetrics {
  gcContent: number;
  meltingTemp: number;
  hammingDistance: number;
  stability: number;
  transitions: number;
  transversions: number;
  repeats: string[];
}

export interface WhatIfResult {
  sequence: Sequence;
  metrics: SequenceMetrics;
  delta: Partial<SequenceMetrics>;
}

// ─── Relationship Analysis ────────────────────────────────────────────────────

export type RelationshipType =
  | 'Identical Twins'
  | 'Full Siblings'
  | 'Parent-Child'
  | 'Half Siblings'
  | 'First Cousins'
  | 'Distant Relatives'
  | 'Unrelated';

export interface RelationshipAnalysis {
  similarityPct: number;
  sharedPositions: number[];
  sharedMutations: { position: number; base: Base }[];
  relationship: RelationshipType;
  confidence: number;
  description: string;
  sharedHaplotype: string;
}

// ─── UI / Flow Types ──────────────────────────────────────────────────────────

export type AppTab = 'simulator' | 'tree' | 'analysis' | 'medical';

export interface FlowNodeData {
  sequence: string;
  mutation?: string;
  mutationType?: MutationType;
  isStart: boolean;
  isTarget: boolean;
  isOnPath: boolean;
  isSelected: boolean;
  depth: number;
  stepIndex: number;
}

export interface Preset {
  name: string;
  description: string;
  start: string;
  target: string;
}

export type MutationSettings = {
  substitutions: boolean;
  insertions: boolean;
  deletions: boolean;
};

// ─── Store Types ──────────────────────────────────────────────────────────────

export interface AppState {
  // Tab
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;

  // Sequences
  startSequence: Sequence;
  targetSequence: Sequence;
  setStartSequence: (seq: Sequence) => void;
  setTargetSequence: (seq: Sequence) => void;

  // Mutation settings
  mutationSettings: MutationSettings;
  toggleMutationSetting: (key: keyof MutationSettings) => void;

  // BFS path
  mutationPath: MutationPath | null;
  isCalculating: boolean;
  findShortestPath: () => void;

  // Animation
  currentStep: number;
  isPlaying: boolean;
  setCurrentStep: (step: number) => void;
  playAnimation: () => void;
  pauseAnimation: () => void;

  // UI state
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  showConfetti: boolean;
  setShowConfetti: (v: boolean) => void;

  // Metrics
  currentMetrics: SequenceMetrics | null;
  targetMetrics: SequenceMetrics | null;

  // What-if
  whatIfBase: string;
  whatIfPosition: number;
  whatIfResult: WhatIfResult | null;
  setWhatIf: (base: string, pos: number) => void;
  computeWhatIf: () => void;

  // Relationship analysis
  relationshipAnalysis: RelationshipAnalysis | null;
  computeRelationship: () => void;
}
