/**
 * App.tsx — HelixPath v2 (Fixed Layout Flow)
 */
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dna, BarChart3, Stethoscope } from 'lucide-react';
import { useStore } from '@/store';
import type { AppTab } from '@/types';

import { SimulatorTab } from '@/components/SimulatorTab';
import { AnalysisTab } from '@/components/AnalysisTab';
import { MedicalInsights } from '@/components/MedicalInsights';
import { TopNavbar } from '@/components/TopNavbar';

// ── Ambient background ─────────────────────────────────────────────
const AmbientBG: React.FC = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
    {[
      { color: '#00f5ff', x: '10%', y: '20%', size: 400 },
      { color: '#bf5fff', x: '80%', y: '10%', size: 320 },
      { color: '#00ff88', x: '60%', y: '70%', size: 280 },
      { color: '#ff4d6d', x: '20%', y: '80%', size: 240 },
      { color: '#ffb700', x: '90%', y: '55%', size: 200 },
    ].map((p, i) => (
      <motion.div
        key={i}
        className="absolute rounded-full"
        style={{
          left: p.x,
          top: p.y,
          width: p.size,
          height: p.size,
          background: p.color,
          filter: 'blur(100px)',
          opacity: 0.035,
          transform: 'translate(-50%,-50%)',
        }}
        animate={{
          x: [0, 30, -20, 0],
          y: [0, -20, 30, 0],
          scale: [1, 1.08, 0.95, 1],
        }}
        transition={{
          duration: 12 + i * 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    ))}
  </div>
);

// ── Tabs ───────────────────────────────────────────────────────────
const TABS = [
  { id: 'simulator', label: 'Simulator', icon: <Dna size={15} /> },
  { id: 'analysis', label: '3D Analysis', icon: <BarChart3 size={15} /> },
  { id: 'medical', label: 'Medical Insights', icon: <Stethoscope size={15} /> },
];

// ── Tab Content (FIXED) ────────────────────────────────────────────
const TabContent: React.FC<{ tab: AppTab }> = ({ tab }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={tab}
        className={`flex-1 min-h-0 flex flex-col ${
          tab === 'medical' ? 'overflow-y-auto' : 'overflow-hidden'
        }`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
      >
        {tab === 'simulator' && <SimulatorTab />}
        {tab === 'analysis' && <AnalysisTab />}
        {tab === 'medical' && <MedicalInsights />}
      </motion.div>
    </AnimatePresence>
  );
};

// ── App ────────────────────────────────────────────────────────────
export default function App() {
  const {
    activeTab,
    setActiveTab,
    isPlaying,
    playAnimation,
    pauseAnimation,
    currentStep,
    setCurrentStep,
    mutationPath,
    findShortestPath,
  } = useStore();

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          isPlaying ? pauseAnimation() : playAnimation();
          break;
        case 'ArrowRight':
          if (mutationPath && currentStep < mutationPath.totalSteps)
            setCurrentStep(currentStep + 1);
          break;
        case 'ArrowLeft':
          if (currentStep > 0) setCurrentStep(currentStep - 1);
          break;
        case 'KeyR':
          setCurrentStep(0);
          pauseAnimation();
          break;
        case 'KeyF':
          findShortestPath();
          break;
        case 'Digit1':
          setActiveTab('simulator');
          break;
        case 'Digit2':
          setActiveTab('analysis');
          break;
        case 'Digit3':
          setActiveTab('medical');
          break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [
    isPlaying,
    currentStep,
    mutationPath,
    setCurrentStep,
    playAnimation,
    pauseAnimation,
    findShortestPath,
    setActiveTab,
  ]);

  return (
    <div className="flex flex-col h-screen min-h-0 overflow-hidden bg-space-gradient relative">

      <AmbientBG />

      {/* Navbar */}
      <TopNavbar />

      {/* Tabs */}
      <div className="flex-shrink-0 border-b border-white/[0.07] bg-space-900/70 backdrop-blur-sm px-4 z-20">
        <div className="flex gap-1 pt-1">
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <motion.button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg border-b-2 ${
                  active
                    ? 'text-neon-cyan border-neon-cyan bg-neon-cyan/5'
                    : 'text-white/40 border-transparent hover:text-white/70 hover:bg-white/[0.04]'
                }`}
              >
                {t.icon}
                <span className="hidden sm:inline">{t.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* MAIN CONTENT (FIXED) */}
      <div className="flex-1 min-h-0 overflow-hidden z-10">
        <TabContent tab={activeTab} />
      </div>
    </div>
  );
}