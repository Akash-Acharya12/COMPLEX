'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { RotateCcw, Eye, Sparkles, Activity } from 'lucide-react';
import { BodySystemId, UserProfile } from '@/types/svastha';
import { BODY_SYSTEMS } from '@/lib/bodySystems';
import { HumanBodyModel } from './HumanBodyModel';

interface HumanTwinCanvasProps {
  profile: UserProfile | null;
  selectedSystem: BodySystemId;
  onSelectSystem: (id: BodySystemId) => void;
  userHeartRateBpm?: number;
  compact?: boolean;
}

function CameraController({
  resetCounter,
}: {
  resetCounter: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (resetCounter === 0) return;
    camera.position.set(0, 0.35, 2.35);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0.08, 0);
      controlsRef.current.update();
    }
  }, [resetCounter, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      target={[0, 0.08, 0]}
      enablePan
      enableZoom
      enableRotate
      minDistance={1.15}
      maxDistance={4.2}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI - 0.15}
    />
  );
}

export function HumanTwinCanvas({
  profile,
  selectedSystem,
  onSelectSystem,
  userHeartRateBpm,
  compact = false,
}: HumanTwinCanvasProps) {
  const [hoveredSystem, setHoveredSystem] = useState<BodySystemId | null>(null);
  const [shellOpacity, setShellOpacity] = useState(0.22);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const [resetCounter, setResetCounter] = useState(0);

  const activeMeta = BODY_SYSTEMS[hoveredSystem ?? selectedSystem];

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border border-[#172D33]/12 bg-gradient-to-b from-[#ECE6DC] via-[#E4DDD1] to-[#D9D0C1] ${
        compact ? 'h-[430px] sm:h-[490px]' : 'h-[520px] sm:h-[620px] lg:h-[660px]'
      }`}
    >
      {/* Top HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 p-3 sm:p-4">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <span className="svastha-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[#172D33]">
            <Activity className="h-3.5 w-3.5 text-[#A85B56]" />
            {userHeartRateBpm
              ? `Heartbeat: User-supplied (${userHeartRateBpm} bpm)`
              : 'Heartbeat & breathing: Illustrative animation'}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsolateSelected((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              isolateSelected
                ? 'bg-[#172D33] text-[#EAE5DC]'
                : 'svastha-glass text-[#172D33] hover:bg-white/90'
            }`}
            title="Dim non-selected systems to inspect one system clearly"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isolateSelected ? 'Focused' : 'Focus System'}
          </button>
          <button
            type="button"
            onClick={() => setShowHotspots((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              showHotspots
                ? 'svastha-glass text-[#172D33]'
                : 'bg-[#34464A]/15 text-[#34464A]'
            }`}
            title="Toggle 3D system labels"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Labels</span>
          </button>
          <button
            type="button"
            onClick={() => setResetCounter((c) => c + 1)}
            className="svastha-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#172D33] hover:bg-white/95 transition"
            title="Reset 3D view"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Hover / Selected Floating Indicator */}
      <div className="pointer-events-none absolute left-3 top-14 z-10 sm:left-4">
        <div className="svastha-glass rounded-2xl px-3 py-2 shadow-sm max-w-[240px]">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: activeMeta.color }}
            />
            <span className="text-xs font-semibold text-[#172D33]">
              {activeMeta.name}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-[#34464A]">
            {hoveredSystem ? 'Click to inspect system details' : activeMeta.summary}
          </p>
        </div>
      </div>

      {/* Three.js Canvas */}
      <Canvas
        camera={{ position: [0, 0.35, 2.35], fov: 38 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.82} />
        <directionalLight position={[3, 5, 4]} intensity={1.15} color="#FFFBF4" />
        <directionalLight position={[-3, 2, -2]} intensity={0.55} color="#B5CED9" />
        <pointLight position={[0, 1.5, 1.6]} intensity={0.45} color="#EAE5DC" />

        <Environment preset="studio" environmentIntensity={0.35} />

        {/* Scientific Pedestal Ring */}
        <group position={[0, -1.07, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.42, 0.44, 64]} />
            <meshBasicMaterial color="#172D33" transparent opacity={0.22} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.62, 0.63, 64]} />
            <meshBasicMaterial color="#648798" transparent opacity={0.2} />
          </mesh>
        </group>

        <HumanBodyModel
          profile={profile}
          selectedSystem={selectedSystem}
          hoveredSystem={hoveredSystem}
          onSelectSystem={onSelectSystem}
          onHoverSystem={setHoveredSystem}
          shellOpacity={shellOpacity}
          isolateSelected={isolateSelected}
          userHeartRateBpm={userHeartRateBpm}
          showHotspots={showHotspots}
        />

        <ContactShadows
          position={[0, -1.06, 0]}
          opacity={0.26}
          scale={2.4}
          blur={2.2}
          far={2}
          color="#172D33"
        />

        <CameraController resetCounter={resetCounter} />
      </Canvas>

      {/* Bottom HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
        <div className="pointer-events-auto svastha-glass flex items-center gap-2.5 rounded-full px-3 py-1.5 text-[11px] text-[#34464A]">
          <span className="font-medium text-[#172D33]">Shell X-Ray</span>
          <input
            type="range"
            min={0.08}
            max={0.5}
            step={0.02}
            value={shellOpacity}
            onChange={(e) => setShellOpacity(parseFloat(e.target.value))}
            aria-label="Adjust body silhouette opacity"
            className="h-1.5 w-20 accent-[#172D33] cursor-pointer"
          />
        </div>

        <span className="svastha-glass rounded-full px-3 py-1 text-[10px] sm:text-[11px] text-[#34464A]">
          Drag to rotate 360° · Scroll/pinch to zoom · Approximate visual proportions only
        </span>
      </div>
    </div>
  );
}
