'use client';

import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Activity, AlertTriangle, Loader2 } from 'lucide-react';
import {
  AnatomicalModelId,
  AnatomyAnimationMode,
  BodySystemId,
  OrganId,
  SystemVisibilityMap,
  UserProfile,
} from '@/types/svastha';
import { ANATOMICAL_ASSET_MANIFEST, ORGAN_CATALOG } from '@/lib/anatomyCatalog';
import { BODY_SYSTEMS } from '@/lib/bodySystems';
import { HumanBodyModel } from './HumanBodyModel';
import { RiggedGaitModel } from './RiggedGaitModel';
import {
  AnatomicalLabelsOverlay,
  ProjectedOrganAnchor,
} from './AnatomicalLabelsOverlay';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  resetKey: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class TwinErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#EAE5DC]">
          <AlertTriangle className="h-8 w-8 text-[#C9AD89]" />
          <p className="mt-3 text-sm font-semibold">
            Unable to render 3D anatomical view in this WebGL context.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="mt-4 rounded-full bg-[#C9AD89] px-4 py-2 text-xs font-bold text-[#172D33]"
          >
            Retry 3D Viewport
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function CameraController({ resetCounter }: { resetCounter: number }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (resetCounter === 0) return;
    camera.position.set(0, 0.22, 2.32);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0.04, 0);
      controlsRef.current.update();
    }
  }, [resetCounter, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      target={[0, 0.04, 0]}
      enablePan
      enableZoom
      enableRotate
      enableDamping
      dampingFactor={0.07}
      minDistance={0.65}
      maxDistance={4.2}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI - 0.15}
    />
  );
}

interface HumanTwinCanvasProps {
  profile: UserProfile | null;
  anatomicalModel: AnatomicalModelId;
  systemVisibility: SystemVisibilityMap;
  splitAnatomy: boolean;
  skinOpacity: number;
  selectedOrgan: OrganId | null;
  selectedSystem: BodySystemId;
  onSelectOrgan: (id: OrganId) => void;
  animationMode: AnatomyAnimationMode;
  isolateSelected: boolean;
  showLabels: boolean;
  resetCounter: number;
  userHeartRateBpm?: number;
  compact?: boolean;
}

export function HumanTwinCanvas({
  profile,
  anatomicalModel,
  systemVisibility,
  splitAnatomy,
  skinOpacity,
  selectedOrgan,
  selectedSystem,
  onSelectOrgan,
  animationMode,
  isolateSelected,
  showLabels,
  resetCounter,
  userHeartRateBpm,
  compact = false,
}: HumanTwinCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dims, setDims] = useState({ width: 0, height: 0 });
  const [hoveredOrgan, setHoveredOrgan] = useState<OrganId | null>(null);
  const [anchors, setAnchors] = useState<ProjectedOrganAnchor[]>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setDims({ width: Math.round(rect.width), height: Math.round(rect.height) });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isWalkingRig = animationMode === 'walking';
  const activeOrgan = hoveredOrgan ?? selectedOrgan;
  const activeOrganMeta = activeOrgan ? ORGAN_CATALOG[activeOrgan] : null;
  const activeSystemMeta = activeOrganMeta
    ? BODY_SYSTEMS[activeOrganMeta.relatedSystem]
    : BODY_SYSTEMS[selectedSystem];
  const assetMeta = ANATOMICAL_ASSET_MANIFEST[anatomicalModel];

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-3xl border border-[#EAE5DC]/14 bg-[radial-gradient(ellipse_at_50%_35%,#1E3B42_0%,#112328_55%,#091316_100%)] shadow-xl ${
        compact ? 'h-[450px] sm:h-[520px]' : 'h-[560px] sm:h-[650px] xl:h-[710px]'
      }`}
    >
      {/* Top Status Badges */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE5DC]/18 bg-[#0A1619]/75 px-3 py-1 text-[11px] font-medium text-[#EAE5DC] backdrop-blur-md">
            <Activity className="h-3.5 w-3.5 text-[#A85B56]" />
            {isWalkingRig
              ? 'Rigged Gait Mode (Xbot · MIT) · Shoulder, Elbow, Hip & Knee Motion'
              : userHeartRateBpm
                ? `Heartbeat: User-supplied (${userHeartRateBpm} bpm)`
                : 'Heartbeat & breathing: Illustrative animation'}
          </span>
        </div>

        <span className="rounded-full border border-[#C9AD89]/30 bg-[#0A1619]/75 px-3 py-1 text-[11px] font-medium text-[#C9AD89] backdrop-blur-md">
          {splitAnatomy && !isWalkingRig
            ? 'Split Anatomy: Muscular (R) · Skeletal (L)'
            : assetMeta.label}
        </span>
      </div>

      {/* Active Structure Pill (Bottom-left, never obstructing chest) */}
      <div className="pointer-events-none absolute bottom-10 left-3 z-20 sm:left-4">
        <div className="rounded-2xl border border-[#EAE5DC]/16 bg-[#0A1619]/82 px-3.5 py-2 backdrop-blur-md max-w-[260px]">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: activeSystemMeta.color }}
            />
            <span className="text-xs font-semibold text-[#EAE5DC]">
              {activeOrganMeta ? activeOrganMeta.name : activeSystemMeta.name}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-[#EAE5DC]/75">
            {hoveredOrgan
              ? 'Click structure to inspect details'
              : activeOrganMeta
                ? activeOrganMeta.location
                : activeSystemMeta.summary}
          </p>
        </div>
      </div>

      {/* 3D WebGL Scene */}
      <TwinErrorBoundary resetKey={`${anatomicalModel}-${animationMode}`}>
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center text-[#EAE5DC]">
              <div className="flex flex-col items-center gap-2.5">
                <Loader2 className="h-8 w-8 animate-spin text-[#C9AD89]" />
                <p className="text-xs font-medium text-[#EAE5DC]/85">
                  Loading {assetMeta.label}...
                </p>
              </div>
            </div>
          }
        >
          <Canvas
            camera={{ position: [0, 0.22, 2.32], fov: 39 }}
            dpr={[1, 2]}
            shadows
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <ambientLight intensity={0.72} color="#F7F3EC" />
            <directionalLight
              position={[2.8, 4.5, 3.6]}
              intensity={1.35}
              color="#FFFDF8"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <directionalLight position={[-3.2, 2.5, 1.5]} intensity={0.62} color="#8CB5C9" />
            <directionalLight position={[0, 2.2, -3.5]} intensity={0.7} color="#C9AD89" />
            <pointLight position={[0, 1.4, 1.5]} intensity={0.38} color="#EAE5DC" />

            <Environment preset="studio" environmentIntensity={0.38} />

            {/* Anatomical Reference Turntable Base */}
            <group position={[0, -0.89, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.38, 0.4, 64]} />
                <meshBasicMaterial color="#C9AD89" transparent opacity={0.32} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.56, 0.57, 64]} />
                <meshBasicMaterial color="#648798" transparent opacity={0.26} />
              </mesh>
            </group>

            {isWalkingRig ? (
              <RiggedGaitModel
                animationMode={animationMode}
                heightCm={profile?.heightCm ?? 172}
                weightKg={profile?.weightKg ?? 69}
              />
            ) : (
              <HumanBodyModel
                profile={profile}
                anatomicalModel={anatomicalModel}
                systemVisibility={systemVisibility}
                splitAnatomy={splitAnatomy}
                skinOpacity={skinOpacity}
                selectedOrgan={selectedOrgan}
                hoveredOrgan={hoveredOrgan}
                onSelectOrgan={onSelectOrgan}
                onHoverOrgan={setHoveredOrgan}
                animationMode={animationMode}
                isolateSelected={isolateSelected}
                userHeartRateBpm={userHeartRateBpm}
                showLabels={showLabels}
                onProjectAnchors={setAnchors}
              />
            )}

            <ContactShadows
              position={[0, -0.885, 0]}
              opacity={0.45}
              scale={2.2}
              blur={2.1}
              far={2}
              color="#040A0C"
            />

            <CameraController resetCounter={resetCounter} />
          </Canvas>
        </Suspense>
      </TwinErrorBoundary>

      {/* Non-overlapping Exterior SVG Leader Lines & Labels (outside R3F Canvas!) */}
      {!isWalkingRig && (
        <AnatomicalLabelsOverlay
          anchors={anchors}
          containerWidth={dims.width}
          containerHeight={dims.height}
          selectedOrgan={selectedOrgan}
          hoveredOrgan={hoveredOrgan}
          onSelectOrgan={onSelectOrgan}
          onHoverOrgan={setHoveredOrgan}
          visible={showLabels}
        />
      )}

      {/* Bottom Disclaimer Strip */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-2 bg-gradient-to-t from-[#071013]/85 to-transparent px-4 py-2 text-[10px] text-[#EAE5DC]/70">
        <span>Drag to rotate 360° · Scroll/pinch to zoom · Click any organ</span>
        <span className="hidden sm:inline">
          Personalized visual approximation · {assetMeta.attributionShort}
        </span>
      </div>
    </div>
  );
}
