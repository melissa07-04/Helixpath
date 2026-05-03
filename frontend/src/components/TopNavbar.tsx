/**
 * TopNavbar.tsx — logo, presets, export, keyboard hint
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, ChevronDown, Dna, Keyboard } from 'lucide-react';
import { useStore } from '@/store';
import { PRESETS } from '@/utils/presets';
import { parseSequence } from '@/utils/bfs';

export const TopNavbar: React.FC = () => {
  const [presetsOpen,   setPresetsOpen]   = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const { setStartSequence, setTargetSequence, mutationPath, startSequence, targetSequence } = useStore();

  const handlePreset = (i: number) => {
    const p = PRESETS[i];
    setStartSequence(parseSequence(p.start));
    setTargetSequence(parseSequence(p.target));
    setPresetsOpen(false);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({
      startSequence: startSequence.join(''),
      targetSequence: targetSequence.join(''),
      path: mutationPath,
      exportedAt: new Date().toISOString(),
    }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'helixpath-export.json'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <nav className="flex items-center justify-between px-5 h-13 border-b border-white/[0.06]
                    bg-space-950/90 backdrop-blur-md z-50 relative flex-shrink-0" style={{ height: 52 }}>
      {/* Logo */}
      <motion.div className="flex items-center gap-2.5" whileHover={{ scale: 1.02 }}>
        <div className="relative">
          <Dna size={20} className="text-neon-cyan animate-spin-slow" />
          <div className="absolute inset-0 blur-md opacity-50"><Dna size={20} className="text-neon-cyan" /></div>
        </div>
        <span className="font-display text-sm font-bold tracking-widest neon-text-cyan">
          HELIX<span className="text-neon-purple">PATH</span>
        </span>
        <span className="hidden md:block text-[9px] text-white/25 font-mono ml-1">DNA MUTATION EXPLORER v2</span>
      </motion.div>

      {/* Right controls */}
      <div className="flex items-center gap-1.5">
        {/* Presets */}
        <div className="relative">
          <motion.button
            className="btn-neon flex items-center gap-1.5 bg-neon-purple/10 border-neon-purple/40
                       text-neon-purple text-xs px-3 py-1.5"
            onClick={() => { setPresetsOpen(o => !o); setShortcutsOpen(false); }}
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          >
            Presets
            <motion.span animate={{ rotate: presetsOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown size={12} />
            </motion.span>
          </motion.button>
          <AnimatePresence>
            {presetsOpen && (
              <motion.div
                className="absolute right-0 top-full mt-2 w-64 glass-card border border-neon-purple/20 overflow-hidden z-50"
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.15 }}
              >
                {PRESETS.map((p, i) => (
                  <motion.button
                    key={i}
                    className="w-full text-left px-3 py-2.5 hover:bg-white/[0.05] transition-colors group border-b border-white/[0.04] last:border-0"
                    onClick={() => handlePreset(i)}
                    whileHover={{ x: 3 }}
                  >
                    <div className="text-xs font-semibold text-white/80 group-hover:text-neon-cyan transition-colors">{p.name}</div>
                    <div className="text-[10px] text-white/30 mt-0.5">{p.description}</div>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Shortcuts */}
        <div className="relative">
          <motion.button
            className="btn-neon bg-white/5 border-white/10 text-white/40 hover:text-white/70 text-xs px-2.5 py-1.5"
            onClick={() => { setShortcutsOpen(o => !o); setPresetsOpen(false); }}
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          >
            <Keyboard size={13} />
          </motion.button>
          <AnimatePresence>
            {shortcutsOpen && (
              <motion.div
                className="absolute right-0 top-full mt-2 w-52 glass-card p-3 z-50"
                initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              >
                <div className="text-[10px] font-semibold text-white/40 mb-2 uppercase tracking-wider">Shortcuts</div>
                {[['Space','Play/Pause'],['←/→','Step through'],['R','Reset'],['F','Find path'],['1–4','Switch tab']].map(([k,d]) => (
                  <div key={k} className="flex justify-between items-center py-0.5">
                    <span className="font-mono text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-neon-cyan">{k}</span>
                    <span className="text-[10px] text-white/40">{d}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Export */}
        <motion.button
          className="btn-cyan flex items-center gap-1.5 text-xs px-3 py-1.5"
          onClick={handleExport}
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
        >
          <Download size={12} />
          <span className="hidden sm:inline">Export</span>
        </motion.button>
      </div>
    </nav>
  );
};
