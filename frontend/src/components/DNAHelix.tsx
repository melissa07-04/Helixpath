/**
 * DNAHelix.tsx — Optimized for Split Layout
 * Bigger, cleaner, better integration with new Simulator tab.
 */
import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '@/store';
import { BASE_HEX } from '@/utils/analysis';
import type { Base, Sequence } from '@/types';

const R = 1.6;
const PITCH = 1.15;
const TURNS = 2.2;

const COMP: Record<Base, Base> = { A: 'T', T: 'A', C: 'G', G: 'C' };

const GlowSphere: React.FC<{
  position: THREE.Vector3;
  base: Base;
  mutated: boolean;
  idx: number;
}> = ({ position, base, mutated, idx }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const color = BASE_HEX[base];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (meshRef.current) {
      const scale = mutated ? 1 + 0.4 * Math.sin(t * 6 + idx) : 1 + 0.08 * Math.sin(t * 1.8 + idx);
      meshRef.current.scale.setScalar(scale);
    }
    if (glowRef.current) {
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity = mutated
        ? 0.25 + 0.2 * Math.sin(t * 6 + idx)
        : 0.08;
    }
  });

  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={mutated ? 4 : 1.5}
          metalness={0.6}
          roughness={0.1}
        />
      </mesh>
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.52, 18, 18]} />
        <meshBasicMaterial color={color} transparent opacity={0.1} depthWrite={false} side={THREE.BackSide} />
      </mesh>
    </group>
  );
};

const Rung: React.FC<{ from: THREE.Vector3; to: THREE.Vector3; mutated: boolean; idx: number }> = 
  ({ from, to, mutated, idx }) => {
    const mid = from.clone().lerp(to, 0.5);
    const dir = to.clone().sub(from).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    return (
      <mesh position={mid} quaternion={quat}>
        <cylinderGeometry args={[0.03, 0.03, from.distanceTo(to), 8]} />
        <meshStandardMaterial
          color={mutated ? "#67e8f9" : "#446688"}
          emissive={mutated ? "#67e8f9" : "#112233"}
          emissiveIntensity={mutated ? 2.5 : 0.4}
          transparent
          opacity={mutated ? 0.95 : 0.6}
        />
      </mesh>
    );
  };

const Backbone: React.FC<{ points: THREE.Vector3[]; color: number; emissive: number }> = 
  ({ points, color, emissive }) => {
    const curve = useMemo(() => new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.6), [points]);
    const geometry = useMemo(() => new THREE.TubeGeometry(curve, 120, 0.085, 12, false), [curve]);

    return (
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={0.6}
          metalness={0.8}
          roughness={0.2}
          transparent
          opacity={0.9}
        />
      </mesh>
    );
  };

const HelixScene: React.FC<{ 
  sequence: Sequence; 
  mutatedIndices: Set<number>;
  onReady?: () => void;
}> = ({ sequence, mutatedIndices, onReady }) => {
  const n = sequence.length;

  const { strand1, strand2 } = useMemo(() => {
    const s1: THREE.Vector3[] = [];
    const s2: THREE.Vector3[] = [];
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2 * TURNS;
      const y = (i - (n - 1) / 2) * PITCH;
      s1.push(new THREE.Vector3(R * Math.cos(angle), y, R * Math.sin(angle)));
      s2.push(new THREE.Vector3(R * Math.cos(angle + Math.PI), y, R * Math.sin(angle + Math.PI)));
    }
    return { strand1: s1, strand2: s2 };
  }, [n]);

  useEffect(() => onReady?.(), [onReady]);

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[8, 10, 8]} intensity={2} color="#67e8f9" />
      <pointLight position={[-8, -8, -8]} intensity={1.5} color="#c084fc" />

      <Stars radius={120} depth={70} count={1800} factor={3} saturation={0} fade speed={0.6} />

      {/* Backbones */}
      {n >= 2 && (
        <>
          <Backbone points={strand1} color={0x22d3ee} emissive={0x164e63} />
          <Backbone points={strand2} color={0xa855f7} emissive={0x4c1d95} />
        </>
      )}

      {/* Bases + Rungs */}
      {strand1.map((p1, i) => {
        const p2 = strand2[i];
        const isMutated = mutatedIndices.has(i);
        return (
          <React.Fragment key={i}>
            <GlowSphere position={p1} base={sequence[i]} mutated={isMutated} idx={i} />
            <GlowSphere position={p2} base={COMP[sequence[i]]} mutated={false} idx={i + n} />
            <Rung from={p1} to={p2} mutated={isMutated} idx={i} />
            {isMutated && <Sparkles count={15} size={3} speed={0.8} position={p1} color="#67e8f9" />}
          </React.Fragment>
        );
      })}

      <OrbitControls 
        autoRotate 
        autoRotateSpeed={0.4}
        enableDamping 
        dampingFactor={0.12}
        minDistance={5} 
        maxDistance={25}
      />
    </>
  );
};

export const DNAHelix: React.FC<{ currentStep?: number }> = ({ currentStep = 0 }) => {
  const { mutationPath, startSequence } = useStore();

  const sequence = useMemo<Sequence>(() => {
    if (!mutationPath?.nodes?.length) return startSequence;
    return mutationPath.nodes[Math.min(currentStep, mutationPath.nodes.length - 1)].sequence;
  }, [mutationPath, currentStep, startSequence]);

  const mutatedIndices = useMemo(() => {
    if (!mutationPath || currentStep === 0) return new Set<number>();
    const node = mutationPath.nodes[currentStep];
    return node?.mutation?.position !== undefined 
      ? new Set([node.mutation.position]) 
      : new Set<number>();
  }, [mutationPath, currentStep]);

  return (
    <div className="w-full h-full relative bg-[#02020a]">
      {/* Top Info Overlay */}
      <div className="absolute top-4 left-4 z-20 glass-card px-4 py-2.5">
        <div className="text-xs font-mono text-cyan-400">CURRENT SEQUENCE</div>
        <div className="flex gap-1 mt-1">
          {sequence.map((b, i) => (
            <span key={i} className="text-lg font-mono font-bold" style={{ color: BASE_HEX[b] }}>
              {b}
            </span>
          ))}
        </div>
      </div>

      <Canvas
        camera={{ position: [0, 0, 14], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <HelixScene sequence={sequence} mutatedIndices={mutatedIndices} />
      </Canvas>
    </div>
  );
};