/**
 * SimulatorTab.tsx — Resizable Split Layout (Tree | Helix)
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Search } from 'lucide-react';
import { useStore } from '@/store';
import { SequenceEditor } from './SequenceEditor';
import { MutationTreeTab } from './MutationTreeTab';
import { DNAHelix } from './DNAHelix';

export const SimulatorTab: React.FC = () => {
  const {
    startSequence, targetSequence, setStartSequence, setTargetSequence,
    mutationSettings, toggleMutationSetting,
    findShortestPath, isCalculating,
    isPlaying, playAnimation, pauseAnimation,
    mutationPath, currentStep, setCurrentStep,
  } = useStore();

  /* ==================== RESIZE STATE ==================== */
  const [topHeight, setTopHeight] = React.useState(260);
  const isDragging = React.useRef(false);

  const handleMouseDown = () => {
    isDragging.current = true;
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging.current) return;

    const newHeight = Math.max(
      150,
      Math.min(e.clientY, window.innerHeight - 200)
    );

    setTopHeight(newHeight);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  React.useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#050505]">

      {/* ==================== TOP PANEL ==================== */}
      <div
        style={{ height: topHeight }}
        className="flex-shrink-0 border-b border-white/10 bg-black/80 p-5 overflow-x-auto"
      >
        <div className="flex items-start gap-8 min-w-max">
          
          <SequenceEditor 
            label="▶ Start Sequence" 
            sequence={startSequence} 
            onChange={setStartSequence} 
            accentColor="#00f5ff" 
          />

          <SequenceEditor 
            label="◼ Target Sequence" 
            sequence={targetSequence} 
            onChange={setTargetSequence} 
            accentColor="#bf5fff" 
          />

          {/* Mutation Types */}
          <div className="min-w-[220px] pt-2">
            <div className="text-xs uppercase tracking-widest text-white/40 mb-3">
              MUTATION TYPES
            </div>
            <div className="space-y-2">
              {['substitutions', 'insertions', 'deletions'].map((key) => (
                <button
                  key={key}
                  onClick={() => toggleMutationSetting(key as any)}
                  className={`w-full text-left px-5 py-3 rounded-2xl border transition-all text-sm ${
                    mutationSettings[key as keyof typeof mutationSettings]
                      ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300'
                      : 'border-white/10 hover:bg-white/5'
                  }`}
                >
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-10 flex flex-col gap-3 min-w-[180px]">
            <motion.button
              onClick={findShortestPath}
              disabled={isCalculating}
              className="btn-cyan px-8 py-3.5 text-base font-semibold flex items-center gap-3"
              whileHover={{ scale: 1.02 }}
            >
              <Search size={20} /> Find Shortest Path
            </motion.button>

            {mutationPath && (
              <div className="flex gap-3">
                <motion.button 
                  onClick={() => { pauseAnimation(); setCurrentStep(0); }}
                  className="btn-secondary flex-1 py-3"
                >
                  <RotateCcw size={18} /> Reset
                </motion.button>

                <motion.button 
                  onClick={isPlaying ? pauseAnimation : playAnimation}
                  className={`flex-1 py-3 rounded-2xl font-semibold flex items-center justify-center gap-2 ${
                    isPlaying ? 'bg-rose-500/80' : 'bg-emerald-500/80'
                  }`}
                >
                  {isPlaying ? (
                    <><Pause size={18} /> Pause</>
                  ) : (
                    <><Play size={18} /> Play</>
                  )}
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ==================== DRAG HANDLE ==================== */}
      <div
        onMouseDown={handleMouseDown}
        className="h-2 cursor-row-resize bg-white/5 hover:bg-cyan-400/40 transition"
      />

      {/* ==================== BOTTOM SPLIT ==================== */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* LEFT: Mutation Tree */}
        <div className="flex-1 flex flex-col border-r border-white/10 overflow-hidden">
          
          <div className="p-4 border-b border-white/10 bg-black/60 flex items-center justify-between flex-shrink-0">
            <h2 className="text-xl font-semibold">Mutation Tree & Steps</h2>

            {mutationPath && (
              <div className="text-cyan-400 font-mono text-sm">
                {mutationPath.totalSteps} steps • Step {currentStep}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-auto p-4 bg-[#0a0a0f]">
            <MutationTreeTab 
              onStepSelect={setCurrentStep} 
              currentStep={currentStep} 
            />
          </div>
        </div>

        {/* RIGHT: DNA HELIX */}
        <div className="flex-[1.15] flex flex-col overflow-hidden relative">
          
          <div className="p-4 border-b border-white/10 bg-black/60 flex justify-between items-center flex-shrink-0">
            <h2 className="text-xl font-semibold">3D DNA Structure</h2>

            {mutationPath && (
              <div className="text-xs text-white/50 font-mono">
                Step {currentStep}
              </div>
            )}
          </div>

          <div className="flex-1 relative overflow-hidden">
            <DNAHelix currentStep={currentStep} />
          </div>
        </div>

      </div>
    </div>
  );
};