/**
 * AnalysisTab.tsx
 * Impact metrics, what-if simulator, plus a compact 3D helix preview.
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Thermometer, Activity, Shield, GitMerge, Repeat2,
  FlaskConical, TrendingUp, TrendingDown, Minus as MinusIcon,
  BarChart3,
} from 'lucide-react';
import { useStore } from '@/store';
import { BASE_COLORS } from '@/utils/analysis';
import type { Base } from '@/types';
import { DNAHelix } from './DNAHelix';

// ── Progress bar ──────────────────────────────────────────────────────────────
const Bar: React.FC<{ value: number; max: number; color: string; label: string; sub?: string }> =
  ({ value, max, color, label, sub }) => {
    const pct = max === 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
    return (
      <div className="space-y-1.5">
        <div className="flex justify-between items-baseline">
          <span className="text-xs text-white/50">{label}</span>
          <span className="text-sm font-mono font-semibold" style={{ color }}>
            {value}{sub ?? ''}
          </span>
        </div>
        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${color}99, ${color})`, boxShadow: `0 0 10px ${color}66` }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        </div>
      </div>
    );
  };

// ── Delta ─────────────────────────────────────────────────────────────────────
const Delta: React.FC<{ val?: number; inverse?: boolean }> = ({ val, inverse }) => {
  if (val === undefined || val === 0) return <MinusIcon size={10} className="text-white/25" />;
  const good = inverse ? val < 0 : val > 0;
  return (
    <span className={`flex items-center gap-0.5 text-[11px] font-mono ${good ? 'text-neon-emerald' : 'text-neon-rose'}`}>
      {good ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {val > 0 ? '+' : ''}{val}
    </span>
  );
};

// ── Gauge ─────────────────────────────────────────────────────────────────────
const Gauge: React.FC<{ value: number; color: string; label: string }> = ({ value, color, label }) => {
  const angle = (value / 100) * 180 - 90;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-20 h-10 overflow-hidden">
        <div className="absolute inset-0 rounded-t-full border-4 border-white/10" style={{ borderBottomWidth: 0, borderRadius: '100px 100px 0 0' }} />
        <motion.div
          className="absolute bottom-0 left-1/2 origin-bottom h-8 w-0.5 rounded-full"
          style={{ background: color, boxShadow: `0 0 8px ${color}`, marginLeft: -1 }}
          initial={{ rotate: -90 }}
          animate={{ rotate: angle }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
        <div className="absolute bottom-0 left-1/2 w-2.5 h-2.5 rounded-full -ml-1.5 -mb-1"
          style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
      </div>
      <div className="text-lg font-display font-bold" style={{ color }}>{value}%</div>
      <div className="text-[10px] text-white/30">{label}</div>
    </div>
  );
};

// ── Main tab ──────────────────────────────────────────────────────────────────
export const AnalysisTab: React.FC = () => {
  const {
    currentMetrics, startSequence, targetSequence,
    whatIfBase, whatIfPosition, whatIfResult,
    setWhatIf, computeWhatIf, mutationPath,
  } = useStore();

  const maxHamming = Math.max(startSequence.length, targetSequence.length);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: scrollable metrics */}
      <div className="w-96 flex-shrink-0 overflow-y-auto border-r border-white/[0.06]">
        <div className="p-4 space-y-5">
          <div className="flex items-center gap-2">
            <BarChart3 size={16} className="text-neon-cyan" />
            <span className="text-sm font-semibold text-white/80">Mutation Impact Analysis</span>
          </div>

          {!currentMetrics ? (
            <div className="glass-card p-6 text-center text-sm text-white/25 font-mono">
              Run BFS in the Simulator tab first
            </div>
          ) : (
            <>
              {/* Gauge row */}
              <div className="glass-card p-4 flex justify-around">
                <Gauge value={currentMetrics.gcContent} color="#00ff88" label="GC Content" />
                <Gauge value={currentMetrics.stability}  color="#bf5fff" label="Stability" />
              </div>

              {/* Progress bars */}
              <div className="glass-card p-4 space-y-4">
                <Bar value={currentMetrics.gcContent}      max={100}       color="#00ff88" label="GC Content"      sub="%" />
                <Bar value={currentMetrics.meltingTemp}    max={100}       color="#ffb700" label="Melting Temp"    sub="°C" />
                <Bar value={maxHamming - currentMetrics.hammingDistance} max={maxHamming} color="#00f5ff" label="Path Progress" sub={` (${currentMetrics.hammingDistance} away)`} />
                <Bar value={currentMetrics.stability}      max={100}       color="#bf5fff" label="Stability Score" sub="%" />
              </div>

              {/* Transition / Transversion */}
              <div className="glass-card p-4">
                <div className="flex items-center gap-2 text-xs text-white/40 uppercase tracking-wider mb-3">
                  <GitMerge size={12} className="text-neon-cyan" /> Mutation Classification
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Transitions', val: currentMetrics.transitions,   color: '#00f5ff', note: 'A↔G, C↔T' },
                    { label: 'Transversions', val: currentMetrics.transversions, color: '#ffb700', note: 'Purine↔Pyr.' },
                  ].map(m => (
                    <div key={m.label} className="text-center">
                      <div className="text-2xl font-display font-bold" style={{ color: m.color }}>{m.val}</div>
                      <div className="text-[10px] text-white/40">{m.label}</div>
                      <div className="text-[9px] text-white/20 font-mono">{m.note}</div>
                    </div>
                  ))}
                </div>
                {currentMetrics.transitions + currentMetrics.transversions > 0 && (
                  <div className="mt-3 h-1.5 rounded-full bg-white/[0.06] overflow-hidden flex">
                    <motion.div
                      className="h-full bg-neon-cyan rounded-l-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(currentMetrics.transitions / (currentMetrics.transitions + currentMetrics.transversions)) * 100}%` }}
                      transition={{ duration: 0.7 }}
                    />
                    <motion.div className="h-full bg-neon-amber rounded-r-full flex-1" />
                  </div>
                )}
              </div>

              {/* Repeat patterns */}
              {currentMetrics.repeats.length > 0 && (
                <div className="glass-card p-4">
                  <div className="flex items-center gap-2 text-xs text-white/40 uppercase tracking-wider mb-2">
                    <Repeat2 size={12} className="text-neon-rose" /> Repeat Patterns Detected
                  </div>
                  {currentMetrics.repeats.map((r, i) => (
                    <div key={i} className="flex items-center gap-2 py-1.5 border-b border-white/[0.04] last:border-0">
                      <span className="text-neon-rose text-xs">⚠</span>
                      <span className="text-[11px] text-neon-rose/70 font-mono">{r}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Path summary */}
              {mutationPath && (
                <div className="glass-card p-4">
                  <div className="text-xs text-white/40 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Activity size={12} className="text-neon-cyan" /> Path Summary
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    {[
                      { label: 'Steps', val: mutationPath.totalSteps, color: '#00f5ff' },
                      { label: 'Subs', val: mutationPath.mutations.filter(m => m.type === 'substitution').length, color: '#00f5ff' },
                      { label: 'Indels', val: mutationPath.mutations.filter(m => m.type !== 'substitution').length, color: '#ff4d6d' },
                    ].map(m => (
                      <div key={m.label}>
                        <div className="text-xl font-display font-bold" style={{ color: m.color }}>{m.val}</div>
                        <div className="text-[10px] text-white/30">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* What-If simulator */}
              <div className="glass-card p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs text-white/40 uppercase tracking-wider">
                  <FlaskConical size={12} className="text-neon-amber" /> What-If Simulator
                </div>
                <p className="text-[11px] text-white/30 leading-relaxed">
                  Preview the impact of a hypothetical extra mutation on the start sequence.
                </p>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-[10px] text-white/30 block mb-1">Position</label>
                    <input
                      type="number" min={1} max={startSequence.length}
                      value={whatIfPosition + 1}
                      onChange={e => setWhatIf(whatIfBase, Number(e.target.value) - 1)}
                      className="w-full bg-space-950 border border-white/10 rounded-lg px-2 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-neon-cyan/40"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] text-white/30 block mb-1">New Base</label>
                    <select
                      value={whatIfBase}
                      onChange={e => setWhatIf(e.target.value, whatIfPosition)}
                      className="w-full bg-space-950 border border-white/10 rounded-lg px-2 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-neon-cyan/40"
                    >
                      {['A','T','C','G'].map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <motion.button
                  className="btn-neon w-full flex items-center justify-center gap-2 bg-neon-amber/10 border-neon-amber/40 text-neon-amber text-xs py-2.5"
                  onClick={computeWhatIf}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                >
                  <FlaskConical size={13} /> Preview Impact
                </motion.button>

                <AnimatePresence>
                  {whatIfResult && (
                    <motion.div
                      className="border-t border-white/[0.06] pt-3 space-y-2"
                      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    >
                      <div className="font-mono text-xs text-white/50">
                        Result: {whatIfResult.sequence.map((b, i) => (
                          <span key={i} style={{ color: BASE_COLORS[b as Base] }}>{b}</span>
                        ))}
                      </div>
                      {[
                        { label: 'GC%', val: whatIfResult.metrics.gcContent, delta: whatIfResult.delta.gcContent, unit: '%', color: '#00ff88' },
                        { label: 'Tm', val: whatIfResult.metrics.meltingTemp, delta: whatIfResult.delta.meltingTemp, unit: '°C', color: '#ffb700' },
                        { label: 'Hamming', val: whatIfResult.metrics.hammingDistance, delta: whatIfResult.delta.hammingDistance, unit: '', color: '#ff4d6d', inverse: true },
                        { label: 'Stability', val: whatIfResult.metrics.stability, delta: whatIfResult.delta.stability, unit: '%', color: '#bf5fff' },
                      ].map(m => (
                        <div key={m.label} className="flex items-center justify-between">
                          <span className="text-[11px] text-white/40">{m.label}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono" style={{ color: m.color }}>{m.val}{m.unit}</span>
                            <Delta val={m.delta} inverse={m.inverse} />
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right: 3D helix preview */}
      <div className="flex-1 overflow-hidden relative">
        <div className="absolute top-3 left-3 z-10">
          <div className="glass-card px-2.5 py-1.5">
            <span className="text-[10px] font-mono text-white/30">LIVE 3D PREVIEW</span>
          </div>
        </div>
        <DNAHelix />
      </div>
    </div>
  );
};
