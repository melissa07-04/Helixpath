/**
 * store/index.ts
 * Zustand global state — now includes activeTab + relationship analysis.
 */
import { create } from 'zustand';
import type {
  AppState, AppTab, Sequence, MutationSettings,
  RelationshipAnalysis, RelationshipType, Base,
} from '@/types';
import { findShortestMutationPath, parseSequence, hammingOrLevenshtein } from '@/utils/bfs';
import { computeMetrics } from '@/utils/analysis';
import { fireConfetti } from '@/utils/presets';

const DEFAULT_START  = parseSequence('ATCGATCG');
const DEFAULT_TARGET = parseSequence('TAGCTAGC');

// ── Relationship heuristic ────────────────────────────────────────────────────
function analyzeRelationship(a: Sequence, b: Sequence): RelationshipAnalysis {
  const len = Math.max(a.length, b.length);
  const minLen = Math.min(a.length, b.length);

  // Count shared positions (same base at same index)
  const sharedPositions: number[] = [];
  const sharedMutations: { position: number; base: Base }[] = [];
  for (let i = 0; i < minLen; i++) {
    if (a[i] === b[i]) {
      sharedPositions.push(i);
      sharedMutations.push({ position: i, base: a[i] });
    }
  }

  const rawSim = minLen === 0 ? 0 : sharedPositions.length / minLen;
  const lenPenalty = Math.abs(a.length - b.length) / len;
  const similarity = Math.max(0, rawSim - lenPenalty * 0.5);
  const similarityPct = Math.round(similarity * 100);

  // Classify
  let relationship: RelationshipType;
  let confidence: number;
  let description: string;

  if (similarityPct >= 98) {
    relationship = 'Identical Twins';
    confidence = 97;
    description = `Near-perfect sequence identity (${similarityPct}%). These sequences are virtually identical — consistent with identical twins sharing the same genome. Every base pair aligns across the entire sequence.`;
  } else if (similarityPct >= 85) {
    relationship = 'Full Siblings';
    confidence = 82;
    description = `High sequence similarity (${similarityPct}%). Strong overlap at ${sharedPositions.length} of ${minLen} positions. This level of shared variation is characteristic of full siblings who each inherit ~50% of their genome from each parent.`;
  } else if (similarityPct >= 75) {
    relationship = 'Parent-Child';
    confidence = 74;
    description = `Substantial similarity (${similarityPct}%). The pattern of shared bases at ${sharedPositions.length} positions resembles a parent-child inheritance model, where one haplotype is passed directly to offspring.`;
  } else if (similarityPct >= 62) {
    relationship = 'Half Siblings';
    confidence = 65;
    description = `Moderate overlap (${similarityPct}%). Sharing ${sharedPositions.length} conserved positions is consistent with half-siblings who share only one biological parent (~25% shared genome on average).`;
  } else if (similarityPct >= 48) {
    relationship = 'First Cousins';
    confidence = 55;
    description = `Partial similarity (${similarityPct}%). The degree of divergence is typical for first cousins, who share about 12.5% of their genome through a common pair of grandparents.`;
  } else if (similarityPct >= 30) {
    relationship = 'Distant Relatives';
    confidence = 40;
    description = `Low but non-trivial similarity (${similarityPct}%). Some conserved positions suggest distant common ancestry, but the level of divergence makes a close relationship unlikely.`;
  } else {
    relationship = 'Unrelated';
    confidence = 85;
    description = `Minimal sequence similarity (${similarityPct}%). The high divergence across almost all positions is consistent with two unrelated individuals from the same species, sharing only background conservation.`;
  }

  // Build shared haplotype alignment visual
  const aStr = a.join('');
  const bStr = b.join('');
  const shared = Array.from({ length: minLen }, (_, i) =>
    a[i] === b[i] ? a[i] : '·'
  ).join('');

  return {
    similarityPct,
    sharedPositions,
    sharedMutations,
    relationship,
    confidence,
    description,
    sharedHaplotype: shared,
  };
}

// ── Store ─────────────────────────────────────────────────────────────────────
export const useStore = create<AppState>((set, get) => ({
  // ── Tab ────────────────────────────────────────────────────────────────────
  activeTab: 'simulator' as AppTab,
  setActiveTab: (tab) => set({ activeTab: tab }),

  // ── Sequences ──────────────────────────────────────────────────────────────
  startSequence:  DEFAULT_START,
  targetSequence: DEFAULT_TARGET,

  setStartSequence: (seq: Sequence) => {
    set({ startSequence: seq, mutationPath: null, currentStep: 0, relationshipAnalysis: null });
    const { targetSequence } = get();
    set({ currentMetrics: computeMetrics(seq, targetSequence) });
  },

  setTargetSequence: (seq: Sequence) => {
    set({ targetSequence: seq, mutationPath: null, currentStep: 0, relationshipAnalysis: null });
    const { startSequence } = get();
    set({ targetMetrics: computeMetrics(seq, startSequence) });
  },

  // ── Mutation Settings ──────────────────────────────────────────────────────
  mutationSettings: {
    substitutions: true,
    insertions:    false,
    deletions:     false,
  } as MutationSettings,

  toggleMutationSetting: (key: keyof MutationSettings) => {
    const { mutationSettings } = get();
    set({
      mutationSettings: { ...mutationSettings, [key]: !mutationSettings[key] },
      mutationPath: null,
      currentStep: 0,
    });
  },

  // ── BFS Path ───────────────────────────────────────────────────────────────
  mutationPath:  null,
  isCalculating: false,

  findShortestPath: () => {
    const { startSequence, targetSequence, mutationSettings } = get();
    set({ isCalculating: true, mutationPath: null, currentStep: 0 });

    setTimeout(() => {
      const path = findShortestMutationPath(startSequence, targetSequence, mutationSettings);
      set({ mutationPath: path, isCalculating: false });

      if (path) {
        const metrics = computeMetrics(startSequence, targetSequence, path.mutations);
        const tMetrics = computeMetrics(targetSequence, startSequence, path.mutations);
        set({ currentMetrics: metrics, targetMetrics: tMetrics });

        if (path.totalSteps <= 3) {
          fireConfetti();
          set({ showConfetti: true });
          setTimeout(() => set({ showConfetti: false }), 3000);
        }
      }
    }, 50);
  },

  // ── Animation ──────────────────────────────────────────────────────────────
  currentStep: 0,
  isPlaying:   false,

  setCurrentStep: (step: number) => set({ currentStep: step }),

  playAnimation: () => {
    const { mutationPath, currentStep } = get();
    if (!mutationPath) return;
    set({ isPlaying: true });
    let step = currentStep;
    const total = mutationPath.totalSteps;
    const interval = setInterval(() => {
      step++;
      set({ currentStep: step });
      if (step >= total) { clearInterval(interval); set({ isPlaying: false }); }
    }, 1200);
    (window as any).__helixInterval = interval;
  },

  pauseAnimation: () => {
    if ((window as any).__helixInterval) {
      clearInterval((window as any).__helixInterval);
      (window as any).__helixInterval = undefined;
    }
    set({ isPlaying: false });
  },

  // ── UI ─────────────────────────────────────────────────────────────────────
  selectedNodeId: null,
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
  showConfetti: false,
  setShowConfetti: (v) => set({ showConfetti: v }),

  // ── Metrics ────────────────────────────────────────────────────────────────
  currentMetrics: computeMetrics(DEFAULT_START, DEFAULT_TARGET),
  targetMetrics:  computeMetrics(DEFAULT_TARGET, DEFAULT_START),

  // ── What-If ────────────────────────────────────────────────────────────────
  whatIfBase:     'A',
  whatIfPosition: 0,
  whatIfResult:   null,

  setWhatIf: (base, pos) => set({ whatIfBase: base, whatIfPosition: pos }),

  computeWhatIf: () => {
    const { startSequence, targetSequence, whatIfBase, whatIfPosition } = get();
    if (whatIfPosition < 0 || whatIfPosition >= startSequence.length) return;
    const newSeq = [...startSequence] as Sequence;
    newSeq[whatIfPosition] = whatIfBase as Base;
    const metrics = computeMetrics(newSeq, targetSequence);
    const current = computeMetrics(startSequence, targetSequence);
    set({
      whatIfResult: {
        sequence: newSeq,
        metrics,
        delta: {
          gcContent:       metrics.gcContent       - current.gcContent,
          meltingTemp:     metrics.meltingTemp     - current.meltingTemp,
          hammingDistance: metrics.hammingDistance - current.hammingDistance,
          stability:       metrics.stability       - current.stability,
        },
      },
    });
  },

  // ── Relationship Analysis ──────────────────────────────────────────────────
  relationshipAnalysis: null,

// In your Zustand store - replace or add this function
computeRelationship: () => {
  const { startSequence, targetSequence } = get();

  if (startSequence.length === 0 || targetSequence.length === 0) return;

  const seqA = startSequence.join('');
  const seqB = targetSequence.join('');

  const minLen = Math.min(seqA.length, seqB.length);
  let matches = 0;
  const sharedPositions: number[] = [];
  const sharedMutations: Array<{ position: number; base: Base }> = [];

  for (let i = 0; i < minLen; i++) {
    if (seqA[i] === seqB[i]) {
      matches++;
      sharedPositions.push(i);
      sharedMutations.push({ position: i, base: seqA[i] as Base });
    }
  }

  const similarityPct = minLen > 0 ? Math.round((matches / minLen) * 100) : 0;

  let relationship: RelationshipType = 'Unrelated';
  let confidence = 30;
  let description = '';

  if (similarityPct >= 95) {
    relationship = 'Identical Twins';
    confidence = 95;
    description = 'Near-perfect match. In real genetics, this would indicate identical twins or the same individual.';
  } else if (similarityPct >= 70) {
    relationship = 'Full Siblings';
    confidence = 85;
    description = 'High similarity typical of full siblings sharing DNA from both parents.';
  } else if (similarityPct >= 50) {
    relationship = 'Parent-Child';
    confidence = 80;
    description = 'Strong match consistent with direct parent-child inheritance (≈50% shared DNA).';
  } else if (similarityPct >= 35) {
    relationship = 'Half Siblings';
    confidence = 68;
    description = 'Moderate similarity — typical of half-siblings sharing one parent.';
  } else if (similarityPct >= 20) {
    relationship = 'First Cousins';
    confidence = 55;
    description = 'Lower similarity expected between first cousins (≈12.5% in real genomes, exaggerated here).';
  } else if (similarityPct >= 8) {
    relationship = 'Distant Relatives';
    confidence = 45;
    description = 'Weak similarity that may indicate distant relation or random chance.';
  } else {
    relationship = 'Unrelated';
    confidence = Math.max(25, 100 - similarityPct * 3);
    description = 'Very low similarity. These sequences are most likely from unrelated individuals.';
  }

  set({
    relationshipAnalysis: {
      relationship,
      similarityPct,
      sharedPositions,
      sharedMutations,
      confidence,
      description,
      sharedHaplotype: sharedMutations.length > 2 
        ? "Shared haplotype segment detected" 
        : "No significant shared haplotype",
    },
  });
},
}));
