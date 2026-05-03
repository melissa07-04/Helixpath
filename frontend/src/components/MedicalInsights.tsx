/**
 * MedicalInsights.tsx — Fully Scrollable (Fixed)
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Stethoscope, AlertTriangle, Users, Dna, Heart,
  ChevronDown, ChevronRight,
} from 'lucide-react';
import { useStore } from '@/store';
import { BASE_COLORS } from '@/utils/analysis';

const REL_COLOR: any = {
  'Full Siblings':    { color: '#00ff88', emoji: '👫' },
  'Half Siblings':    { color: '#ffb700', emoji: '🤝' },
  'Parent-Child':     { color: '#bf5fff', emoji: '👪' },
  'Identical Twins':  { color: '#00f5ff', emoji: '👯' },
  'First Cousins':    { color: '#ff8c00', emoji: '🌳' },
  'Distant Relatives':{ color: '#f59e0b', emoji: '🔗' },
  'Unrelated':        { color: '#94a3b8', emoji: '❓' },
};

export const MedicalInsights: React.FC = () => {
  const { startSequence, targetSequence, relationshipAnalysis, computeRelationship } = useStore();
  const rel = relationshipAnalysis;
  const cfg = rel ? REL_COLOR[rel.relationship] || REL_COLOR['Unrelated'] : null;

  return (
    <div className="h-screen min-h-0 overflow-y-auto bg-[#050505] scrollbar-thin scrollbar-thumb-cyan-500/30 scrollbar-track-transparent">
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-10 min-h-full">

        {/* Disclaimer */}
        <motion.div
          className="border border-amber-500/30 bg-amber-500/5 rounded-2xl p-6 flex gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <AlertTriangle className="text-amber-400 mt-0.5 flex-shrink-0" size={22} />
          <div className="text-sm text-amber-300/90 leading-relaxed">
            <strong>Educational Simulation Only.</strong> This is a simplified model using short sequences for learning purposes. 
            It is <strong>NOT</strong> real genetic testing or medical advice.
          </div>
        </motion.div>

        <div className="flex items-center gap-4">
          <Stethoscope size={32} className="text-cyan-400" />
          <div>
            <h1 className="text-4xl font-bold">Medical Insights</h1>
            <p className="text-white/60">Relationship Prediction • Educational Biology</p>
          </div>
        </div>

        {/* Sequences */}
        <div className="glass-card p-6">
          <h3 className="uppercase text-xs tracking-widest text-white/40 mb-4">CURRENT SEQUENCES</h3>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-cyan-400 mb-2">Sample A (Start)</p>
              <div className="flex gap-2 flex-wrap">
                {startSequence.map((b, i) => (
                  <span
                    key={i}
                    className="text-xl font-mono font-bold w-9 h-9 flex items-center justify-center rounded border"
                    style={{ color: BASE_COLORS[b], borderColor: `${BASE_COLORS[b]}50` }}
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-purple-400 mb-2">Sample B (Target)</p>
              <div className="flex gap-2 flex-wrap">
                {targetSequence.map((b, i) => (
                  <span
                    key={i}
                    className="text-xl font-mono font-bold w-9 h-9 flex items-center justify-center rounded border"
                    style={{ color: BASE_COLORS[b], borderColor: `${BASE_COLORS[b]}50` }}
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Analyze Button */}
        <motion.button
          onClick={computeRelationship}
          className="w-full py-6 text-xl font-semibold rounded-3xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:brightness-110 transition-all flex items-center justify-center gap-3"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
        >
          <Users size={26} /> Analyse Relationship
        </motion.button>

        {/* Results */}
        <AnimatePresence>
          {rel && cfg && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-10 text-center"
            >
              <div className="text-7xl mb-6">{cfg.emoji}</div>
              <h2 className="text-5xl font-bold mb-3" style={{ color: cfg.color }}>
                {rel.relationship}
              </h2>
              <p className="text-4xl font-mono text-white/80">{rel.similarityPct}% Similarity</p>
              <p className="mt-6 text-lg text-white/70 max-w-2xl mx-auto">{rel.description}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Educational Content */}
        <div className="space-y-6 pt-6">
          <h3 className="uppercase text-xs tracking-widest text-white/40">
            Learn More About DNA Relationships
          </h3>

          <div className="space-y-4">
            <BioCard title="Full Siblings vs Half Siblings" icon={<Users size={18} />}>
              Full siblings share ~50% of DNA. Half-siblings share ~25%. In this simulation we exaggerate the effect for clarity.
            </BioCard>

            <BioCard title="Parent-Child Relationship" icon={<Heart size={18} />}>
              Children inherit exactly 50% of their DNA from each parent. This is the most consistent relationship pattern.
            </BioCard>

            <BioCard title="Why This Simulation Uses Short Sequences" icon={<Dna size={18} />}>
              Real genomes have 3 billion bases. We use 8–12 bases here so you can clearly see how mutations affect similarity.
            </BioCard>
          </div>
        </div>

        <div className="h-20" />
      </div>
    </div>
  );
};

// BioCard Component
const BioCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, icon, children }) => {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="glass-card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-6 py-5 flex items-center justify-between hover:bg-white/5 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          {icon}
          <span className="font-medium text-white/90">{title}</span>
        </div>
        {open ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
      </button>

      {open && (
        <div className="px-6 pb-6 text-white/70 text-[15px] leading-relaxed border-t border-white/10 pt-4">
          {children}
        </div>
      )}
    </div>
  );
};