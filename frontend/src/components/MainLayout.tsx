// frontend/src/components/MainLayout.tsx
import { useState } from 'react';
import {SequenceEditor } from './SequenceEditor';
import { MutationTreeTab } from './MutationTreeTab';   // We'll update this too
import {DNAHelix} from './DNAHelix';

export default function MainLayout() {
  const [selectedStep, setSelectedStep] = useState<number | null>(null);

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] text-white overflow-hidden">
      {/* Top Horizontal Sequence Bar */}
      <div className="border-b border-cyan-500/20 bg-black/60 p-4 overflow-x-auto whitespace-nowrap">
        <div className="flex gap-8 min-w-max">
          <SequenceEditor type="start" />
          <SequenceEditor type="target" />
          {/* Mutation toggles */}
          <div className="flex flex-col gap-2">
            <label className="text-sm text-cyan-400">Mutation Types</label>
            {/* toggles here */}
          </div>
        </div>
      </div>

      {/* Bottom Split View */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Mutation Tree */}
        <div className="flex-1 border-r border-cyan-500/20 overflow-auto p-4">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            Mutation Tree
          </h2>
          <MutationTreeTab onStepSelect={setSelectedStep} />
        </div>

        {/* Right: 3D Helix */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-cyan-500/20 flex justify-between items-center">
            <h2 className="text-xl font-semibold">3D DNA Helix</h2>
            <div className="text-sm text-cyan-400">
              Step {selectedStep !== null ? selectedStep : 'Current'}
            </div>
          </div>
          <div className="flex-1 relative overflow-hidden">
            <DNAHelix highlightStep={selectedStep} />
          </div>
        </div>
      </div>
    </div>
  );
}

