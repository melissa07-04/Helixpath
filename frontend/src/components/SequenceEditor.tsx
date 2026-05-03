/**
 * SequenceEditor.tsx
 * Interactive DNA sequence editor — click to change base, insert, delete.
 */
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import type { Base, Sequence } from '@/types';
import { BASE_COLORS } from '@/utils/analysis';

const BASES: Base[] = ['A', 'T', 'C', 'G'];
const MAX_LEN = 12;

interface DropdownProps {
  position: number;
  onSelect: (base: Base) => void;
  onClose: () => void;
}
const BaseDropdown: React.FC<DropdownProps> = ({ position, onSelect, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);

  return (
    <motion.div
      ref={ref}
      className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 z-50 glass-card p-1.5 flex gap-1 border-white/10 shadow-2xl"
      initial={{ opacity: 0, scale: 0.8, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: -4 }}
      transition={{ duration: 0.12 }}
    >
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] text-white/30 font-mono whitespace-nowrap">
        pos {position + 1}
      </div>
      {BASES.map(b => (
        <motion.button
          key={b}
          className={`base-chip base-${b} w-7 h-7 text-xs`}
          onClick={() => { onSelect(b); onClose(); }}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
        >{b}</motion.button>
      ))}
    </motion.div>
  );
};

interface Props {
  label: string;
  sequence: Sequence;
  onChange: (seq: Sequence) => void;
  accentColor?: string;
}

export const SequenceEditor: React.FC<Props> = ({
  label, sequence, onChange, accentColor = '#00f5ff',
}) => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const updateBase = (i: number, b: Base) => {
    const next = [...sequence] as Sequence;
    next[i] = b;
    onChange(next);
  };

  const insertBase = (i: number) => {
    if (sequence.length >= MAX_LEN) return;
    onChange([
      ...sequence.slice(0, i + 1),
      'A' as Base,
      ...sequence.slice(i + 1),
    ] as Sequence);
  };

  const deleteBase = (i: number) => {
    if (sequence.length <= 1) return;
    onChange(sequence.filter((_, j) => j !== i) as Sequence);
    if (openIdx === i) setOpenIdx(null);
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-xs font-semibold" style={{ color: accentColor }}>{label}</span>
        <span className="text-[10px] font-mono text-white/30">
          {sequence.length}/{MAX_LEN}
          {sequence.length >= MAX_LEN && (
            <span className="text-neon-rose ml-1">max</span>
          )}
        </span>
      </div>

      <div className="flex flex-wrap gap-1 min-h-12 p-2 rounded-lg bg-space-950/60 border border-white/[0.06]">
        <AnimatePresence mode="popLayout">
          {sequence.map((base, i) => (
            <motion.div
              key={`${i}-${base}`}
              className="relative flex flex-col items-center group"
              layout
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.15 }}
            >
              <span className="text-[8px] text-white/20 mb-0.5 font-mono leading-none">{i + 1}</span>
              <button
                className={`base-chip base-${base}`}
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
                style={{
                  boxShadow: openIdx === i
                    ? `0 0 14px ${BASE_COLORS[base]}66`
                    : undefined,
                }}
              >{base}</button>

              {/* Delete on hover */}
              <motion.button
                className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-neon-rose/20 border border-neon-rose/40 text-neon-rose flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                onClick={(e) => { e.stopPropagation(); deleteBase(i); }}
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.9 }}
              ><Minus size={7} /></motion.button>

              <AnimatePresence>
                {openIdx === i && (
                  <BaseDropdown
                    position={i}
                    onSelect={b => updateBase(i, b)}
                    onClose={() => setOpenIdx(null)}
                  />
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>

        {sequence.length < MAX_LEN && (
          <motion.button
            className="w-8 h-8 mt-4 rounded-md border border-dashed border-white/15 text-white/25 flex items-center justify-center hover:border-white/35 hover:text-white/50 transition-colors"
            onClick={() => insertBase(sequence.length - 1)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          ><Plus size={11} /></motion.button>
        )}
      </div>

      <div className="font-mono text-[10px] text-white/20 px-1 tracking-widest">
        5'–{sequence.join('')}–3'
      </div>
    </div>
  );
};
