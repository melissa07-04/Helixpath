/**
 * server.js
 * HelixPath Express backend.
 * Provides REST API for BFS mutation path computation and analysis.
 * (All heavy logic runs client-side too; this backend adds server-side validation
 *  and a future data-persistence layer.)
 */
const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());
app.use(morgan('dev'));

// ── Constants ─────────────────────────────────────────────────────────────────
const VALID_BASES = new Set(['A', 'T', 'C', 'G']);
const MAX_SEQ_LEN = 14;
const MAX_DEPTH   = 8;

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Validate a DNA sequence string */
function validateSeq(seq) {
  if (!seq || typeof seq !== 'string') return 'Sequence must be a string';
  if (seq.length === 0) return 'Sequence cannot be empty';
  if (seq.length > MAX_SEQ_LEN) return `Sequence too long (max ${MAX_SEQ_LEN})`;
  for (const ch of seq) {
    if (!VALID_BASES.has(ch)) return `Invalid base: ${ch}`;
  }
  return null;
}

/** GC content */
function gcContent(seq) {
  const gc = seq.split('').filter(b => b === 'G' || b === 'C').length;
  return Math.round((gc / seq.length) * 100);
}

/** Wallace rule Tm */
function meltingTemp(seq) {
  const at = seq.split('').filter(b => b === 'A' || b === 'T').length;
  const gc = seq.split('').filter(b => b === 'G' || b === 'C').length;
  return 2 * at + 4 * gc;
}

/** Hamming distance */
function hammingDistance(a, b) {
  if (a.length !== b.length) return Math.abs(a.length - b.length) + a.length;
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

/** Detect repeats */
function detectRepeats(seq) {
  const found = [];
  for (let i = 0; i < seq.length - 3; i++) {
    const di = seq.slice(i, i + 2);
    if (seq.slice(i + 2, i + 4) === di) {
      const msg = `Dinucleotide repeat: ${di}${di}`;
      if (!found.includes(msg)) found.push(msg);
    }
  }
  const homo = seq.match(/(.)\1{2,}/g);
  if (homo) homo.forEach(m => {
    const msg = `Homopolymer run: ${m}`;
    if (!found.includes(msg)) found.push(msg);
  });
  return found;
}

/** BFS implementation (mirrors frontend logic) */
function bfs(start, target, settings, maxDepth) {
  const BASES = ['A','T','C','G'];
  const seqKey = s => s.join ? s.join('') : s;
  const parseSeq = s => s.split('');

  const startArr  = parseSeq(start);
  const targetArr = parseSeq(target);
  const targetKey = seqKey(targetArr);

  if (start === target) return null;

  function neighbors(seq) {
    const result = [];
    // Substitutions
    if (settings.substitutions !== false) {
      for (let i = 0; i < seq.length; i++) {
        for (const b of BASES) {
          if (b !== seq[i]) {
            const next = [...seq]; next[i] = b;
            result.push({ seq: next, mutation: { type:'substitution', position:i, from:seq[i], to:b, label:`Pos ${i+1}: ${seq[i]}→${b}` } });
          }
        }
      }
    }
    // Deletions
    if (settings.deletions && seq.length > 1) {
      for (let i = 0; i < seq.length; i++) {
        const next = seq.filter((_, j) => j !== i);
        result.push({ seq: next, mutation: { type:'deletion', position:i, from:seq[i], label:`Del ${seq[i]} @${i+1}` } });
      }
    }
    // Insertions
    if (settings.insertions && seq.length < MAX_SEQ_LEN) {
      for (let i = 0; i <= seq.length; i++) {
        for (const b of BASES) {
          const next = [...seq.slice(0,i), b, ...seq.slice(i)];
          result.push({ seq: next, mutation: { type:'insertion', position:i, to:b, label:`Ins ${b} @${i+1}` } });
        }
      }
    }
    // Sort by Hamming distance to target
    result.sort((a,b) => {
      const da = hammingDistance(a.seq.join(''), target);
      const db = hammingDistance(b.seq.join(''), target);
      return da - db;
    });
    return result;
  }

  const queue = [{ id: start, sequence: startArr, depth: 0 }];
  const visited = new Map([[start, queue[0]]]);

  while (queue.length > 0) {
    const current = queue.shift();
    if (current.depth >= maxDepth) continue;

    for (const { seq, mutation } of neighbors(current.sequence)) {
      const key = seqKey(seq);
      if (visited.has(key)) continue;

      const node = { id: key, sequence: seq, mutation, parent: current.id, depth: current.depth + 1 };
      visited.set(key, node);

      if (key === targetKey) {
        // Reconstruct
        const nodes = [];
        let cur = node;
        while (cur) {
          nodes.unshift(cur);
          cur = cur.parent ? visited.get(cur.parent) : undefined;
        }
        return {
          nodes,
          mutations: nodes.slice(1).map(n => n.mutation).filter(Boolean),
          totalSteps: nodes.length - 1,
        };
      }
      queue.push(node);
    }
  }
  return null;
}

// ── Routes ────────────────────────────────────────────────────────────────────

/** Health check */
app.get('/api/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0' });
});

/**
 * POST /api/bfs
 * Body: { start: string, target: string, settings?: { substitutions?, insertions?, deletions? } }
 * Returns: MutationPath | { error }
 */
app.post('/api/bfs', (req, res) => {
  const { start, target, settings = {} } = req.body;

  const startUp  = (start || '').toUpperCase();
  const targetUp = (target || '').toUpperCase();

  const errS = validateSeq(startUp);
  if (errS) return res.status(400).json({ error: `Start sequence: ${errS}` });

  const errT = validateSeq(targetUp);
  if (errT) return res.status(400).json({ error: `Target sequence: ${errT}` });

  const t0 = Date.now();
  const result = bfs(startUp, targetUp, {
    substitutions: settings.substitutions !== false,
    insertions:    !!settings.insertions,
    deletions:     !!settings.deletions,
  }, MAX_DEPTH);
  const ms = Date.now() - t0;

  if (!result) {
    return res.json({ path: null, message: 'No path found within depth limit', computeMs: ms });
  }

  res.json({ path: result, computeMs: ms });
});

/**
 * POST /api/analyze
 * Body: { sequence: string, target: string }
 * Returns sequence metrics
 */
app.post('/api/analyze', (req, res) => {
  const { sequence, target } = req.body;
  const seq = (sequence || '').toUpperCase();
  const tgt = (target || '').toUpperCase();

  const err = validateSeq(seq);
  if (err) return res.status(400).json({ error: err });

  const repeats = detectRepeats(seq);
  const stability = Math.max(0, Math.min(100,
    gcContent(seq) + Math.min(seq.length * 3, 30) - repeats.length * 8
  ));

  res.json({
    gcContent:      gcContent(seq),
    meltingTemp:    meltingTemp(seq),
    hammingDistance: tgt ? hammingDistance(seq, tgt) : 0,
    stability:      Math.round(stability),
    repeats,
  });
});

/**
 * GET /api/presets
 * Returns preset sequences
 */
app.get('/api/presets', (_, res) => {
  res.json([
    { name: 'Sickle Cell',    start: 'ACTCCTGAGGA', target: 'ACTCCTGTGGA', description: 'HBB gene point mutation' },
    { name: 'Simple Swap',    start: 'ATCGATCG',    target: 'TAGCTAGC',    description: '2-step beginner path' },
    { name: 'GC Enrichment',  start: 'ATATATATAT',  target: 'GCGCGCGCGC',  description: 'Increase GC content' },
    { name: 'Random Beauty',  start: 'ACGTACGT',    target: 'TGCATGCA',    description: 'Colorful sequence' },
    { name: 'Palindrome',     start: 'AAGCTT',      target: 'GAATTC',      description: 'Restriction site' },
  ]);
});

// ── 404 fallback ──────────────────────────────────────────────────────────────
app.use((_, res) => res.status(404).json({ error: 'Not found' }));

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, _, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🧬 HelixPath API running on http://localhost:${PORT}`);
  console.log(`   Endpoints: /api/health  /api/bfs  /api/analyze  /api/presets\n`);
});
