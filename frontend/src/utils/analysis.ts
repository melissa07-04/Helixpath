/**
 * analysis.ts
 * Computes biologically-inspired metrics for DNA sequences and mutation paths.
 */
import type { Base, Sequence, SequenceMetrics, Mutation } from '@/types';

/** GC content as percentage */
export function gcContent(seq: Sequence): number {
  if (seq.length === 0) return 0;
  const gc = seq.filter(b => b === 'G' || b === 'C').length;
  return Math.round((gc / seq.length) * 100);
}

/**
 * Melting temperature estimate (Wallace rule for short oligos):
 * Tm = 2°C × (A+T) + 4°C × (G+C)
 */
export function meltingTemp(seq: Sequence): number {
  const at = seq.filter(b => b === 'A' || b === 'T').length;
  const gc = seq.filter(b => b === 'G' || b === 'C').length;
  return 2 * at + 4 * gc;
}

/**
 * Transition vs Transversion classification.
 * Transitions: A↔G (purines) or C↔T (pyrimidines)
 * Transversions: purine↔pyrimidine
 */
export function classifyMutation(from: Base, to: Base): 'transition' | 'transversion' {
  const purines = new Set<Base>(['A', 'G']);
  const fromPurine = purines.has(from);
  const toPurine = purines.has(to);
  return fromPurine === toPurine ? 'transition' : 'transversion';
}

/** Count transitions and transversions in a list of mutations */
export function countTransitions(mutations: Mutation[]): { transitions: number; transversions: number } {
  let transitions = 0;
  let transversions = 0;
  for (const m of mutations) {
    if (m.type === 'substitution' && m.from && m.to) {
      const cls = classifyMutation(m.from, m.to);
      if (cls === 'transition') transitions++;
      else transversions++;
    }
  }
  return { transitions, transversions };
}

/** Detect dinucleotide and trinucleotide repeats */
export function detectRepeats(seq: Sequence): string[] {
  const s = seq.join('');
  const found: string[] = [];

  // Dinucleotide repeats (length ≥ 2 repeats)
  for (let i = 0; i < s.length - 3; i++) {
    const di = s.slice(i, i + 2);
    if (s.slice(i + 2, i + 4) === di) {
      const msg = `Dinucleotide repeat: ${di}${di}`;
      if (!found.includes(msg)) found.push(msg);
    }
  }

  // Trinucleotide repeats
  for (let i = 0; i < s.length - 5; i++) {
    const tri = s.slice(i, i + 3);
    if (s.slice(i + 3, i + 6) === tri) {
      const msg = `Trinucleotide repeat: ${tri}${tri}`;
      if (!found.includes(msg)) found.push(msg);
    }
  }

  // Homopolymers (e.g., AAAA)
  const homoMatch = s.match(/(.)\1{2,}/g);
  if (homoMatch) {
    homoMatch.forEach(m => {
      const msg = `Homopolymer run: ${m}`;
      if (!found.includes(msg)) found.push(msg);
    });
  }

  return found;
}

/**
 * Stability score heuristic (0–100).
 * Higher GC → more stable. Repeats → less stable. Short seq → less stable.
 */
export function stabilityScore(seq: Sequence, repeats: string[]): number {
  const gc = gcContent(seq);
  const repeatPenalty = repeats.length * 8;
  const lengthBonus = Math.min(seq.length * 3, 30);
  const score = Math.max(0, Math.min(100, gc + lengthBonus - repeatPenalty));
  return Math.round(score);
}

/** Hamming distance (for equal-length seqs only) */
export function hammingDistance(a: Sequence, b: Sequence): number {
  if (a.length !== b.length) return Math.abs(a.length - b.length) + a.length;
  return a.reduce((acc, base, i) => acc + (base !== b[i] ? 1 : 0), 0);
}

/** Compute all metrics for a sequence relative to a target */
export function computeMetrics(
  seq: Sequence,
  target: Sequence,
  mutations: Mutation[] = []
): SequenceMetrics {
  const repeats = detectRepeats(seq);
  const { transitions, transversions } = countTransitions(mutations);
  return {
    gcContent: gcContent(seq),
    meltingTemp: meltingTemp(seq),
    hammingDistance: hammingDistance(seq, target),
    stability: stabilityScore(seq, repeats),
    transitions,
    transversions,
    repeats,
  };
}

/** Color for a base */
export const BASE_COLORS: Record<Base, string> = {
  A: '#00ff88',   // emerald
  T: '#ff4d6d',   // rose
  C: '#4361ee',   // blue
  G: '#ffb700',   // amber
};

/** Three.js hex colors for bases */
export const BASE_HEX: Record<Base, number> = {
  A: 0x00ff88,
  T: 0xff4d6d,
  C: 0x4361ee,
  G: 0xffb700,
};

/** Tailwind class names for bases */
export const BASE_TAILWIND: Record<Base, string> = {
  A: 'text-neon-emerald border-neon-emerald bg-neon-emerald/10',
  T: 'text-neon-rose border-neon-rose bg-neon-rose/10',
  C: 'text-neon-blue border-neon-blue bg-neon-blue/10',
  G: 'text-neon-amber border-neon-amber bg-neon-amber/10',
};
