/**
 * bfs.ts
 * BFS-based shortest mutation path finder between two DNA sequences.
 * Supports substitutions, insertions, and deletions.
 */
import type {
  Base, Sequence, Mutation, MutationNode, MutationPath, MutationSettings
} from '@/types';

const BASES: Base[] = ['A', 'T', 'C', 'G'];

/** Convert sequence array to a comparable string key */
export const seqKey = (seq: Sequence): string => seq.join('');

/** Convert string to Sequence */
export const parseSequence = (s: string): Sequence =>
  s.toUpperCase().split('').filter((c): c is Base => BASES.includes(c as Base));

/** Generate all possible 1-step mutations from a sequence */
function generateNeighbors(
  seq: Sequence,
  target: Sequence,
  settings: MutationSettings
): { seq: Sequence; mutation: Mutation }[] {
  const neighbors: { seq: Sequence; mutation: Mutation }[] = [];

  // Substitutions
  if (settings.substitutions) {
    for (let i = 0; i < seq.length; i++) {
      for (const base of BASES) {
        if (base !== seq[i]) {
          // Prioritize mutations that move toward target
          const newSeq = [...seq] as Sequence;
          newSeq[i] = base;
          neighbors.push({
            seq: newSeq,
            mutation: {
              type: 'substitution',
              position: i,
              from: seq[i],
              to: base,
              label: `Pos ${i + 1}: ${seq[i]}→${base}`,
            },
          });
        }
      }
    }
  }

  // Deletions
  if (settings.deletions && seq.length > 1) {
    for (let i = 0; i < seq.length; i++) {
      const newSeq = [...seq.slice(0, i), ...seq.slice(i + 1)] as Sequence;
      neighbors.push({
        seq: newSeq,
        mutation: {
          type: 'deletion',
          position: i,
          from: seq[i],
          label: `Del ${seq[i]} @${i + 1}`,
        },
      });
    }
  }

  // Insertions
  if (settings.insertions && seq.length < 14) {
    for (let i = 0; i <= seq.length; i++) {
      for (const base of BASES) {
        const newSeq = [
          ...seq.slice(0, i), base, ...seq.slice(i)
        ] as Sequence;
        neighbors.push({
          seq: newSeq,
          mutation: {
            type: 'insertion',
            position: i,
            to: base,
            label: `Ins ${base} @${i + 1}`,
          },
        });
      }
    }
  }

  // Smart sort: prioritize mutations that reduce distance to target
  neighbors.sort((a, b) => {
    const da = hammingOrLevenshtein(a.seq, target);
    const db = hammingOrLevenshtein(b.seq, target);
    return da - db;
  });

  return neighbors;
}

/** Simple Hamming distance (same-length) or Levenshtein distance */
export function hammingOrLevenshtein(a: Sequence, b: Sequence): number {
  if (a.length === b.length) {
    let dist = 0;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) dist++;
    }
    return dist;
  }
  return levenshtein(a, b);
}

/** Full Levenshtein distance */
export function levenshtein(a: Sequence, b: Sequence): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}

/**
 * BFS to find shortest mutation path from start → target.
 * Returns null if sequences are identical or path not found within depth limit.
 */
export function findShortestMutationPath(
  start: Sequence,
  target: Sequence,
  settings: MutationSettings,
  maxDepth = 8
): MutationPath | null {
  const startKey = seqKey(start);
  const targetKey = seqKey(target);

  if (startKey === targetKey) return null;

  // BFS
  const queue: MutationNode[] = [{
    id: startKey,
    sequence: start,
    depth: 0,
  }];
  const visited = new Map<string, MutationNode>();
  visited.set(startKey, queue[0]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.depth >= maxDepth) continue;

    const neighbors = generateNeighbors(current.sequence, target, settings);

    for (const { seq, mutation } of neighbors) {
      const key = seqKey(seq);
      if (visited.has(key)) continue;

      const node: MutationNode = {
        id: key,
        sequence: seq,
        mutation,
        parent: current.id,
        depth: current.depth + 1,
      };
      visited.set(key, node);

      if (key === targetKey) {
        // Reconstruct path
        return reconstructPath(node, visited);
      }
      queue.push(node);
    }
  }
  return null;
}

/** Reconstruct path from target node back to root */
function reconstructPath(
  target: MutationNode,
  visited: Map<string, MutationNode>
): MutationPath {
  const nodes: MutationNode[] = [];
  let current: MutationNode | undefined = target;

  while (current) {
    nodes.unshift(current);
    current = current.parent ? visited.get(current.parent) : undefined;
  }

  return {
    nodes,
    mutations: nodes
      .slice(1)
      .map((n) => n.mutation!)
      .filter(Boolean),
    totalSteps: nodes.length - 1,
  };
}
