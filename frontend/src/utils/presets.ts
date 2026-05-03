/**
 * presets.ts + confetti helper
 */
import type { Preset } from '@/types';

export const PRESETS: Preset[] = [
  {
    name: 'Sickle Cell',
    description: 'HBB gene – single point mutation (GAG→GTG)',
    start:  'ACTCCTGAGGA',
    target: 'ACTCCTGTGGA',
  },
  {
    name: 'Simple Swap',
    description: 'Beginner – 2-step path',
    start:  'ATCGATCG',
    target: 'TAGCTAGC',
  },
  {
    name: 'GC Enrichment',
    description: 'Increase GC content for stability',
    start:  'ATATATATAT',
    target: 'GCGCGCGCGC',
  },
  {
    name: 'Random Beauty',
    description: 'A visually striking colour sequence',
    start:  'ACGTACGT',
    target: 'TGCATGCA',
  },
  {
    name: 'Palindrome',
    description: 'Create a palindromic restriction site',
    start:  'AAGCTT',
    target: 'GAATTC',
  },
];

/** Fire confetti from canvas-confetti */
export async function fireConfetti() {
  const confetti = (await import('canvas-confetti')).default;
  const colors = ['#00f5ff', '#bf5fff', '#00ff88', '#ff4d6d', '#ffb700'];

  confetti({
    particleCount: 120,
    spread: 80,
    origin: { y: 0.6 },
    colors,
    shapes: ['circle', 'square'],
    scalar: 1.2,
  });

  setTimeout(() => {
    confetti({
      particleCount: 60,
      spread: 120,
      origin: { y: 0.6, x: 0.2 },
      colors,
    });
  }, 250);

  setTimeout(() => {
    confetti({
      particleCount: 60,
      spread: 120,
      origin: { y: 0.6, x: 0.8 },
      colors,
    });
  }, 400);
}
