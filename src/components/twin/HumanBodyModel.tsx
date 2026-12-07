'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  AppearancePreference,
  AvatarTone,
  BodySystemId,
  UserProfile,
} from '@/types/svastha';
import { BODY_SYSTEMS, BODY_SYSTEM_ORDER } from '@/lib/bodySystems';
import { calculateBmi } from '@/lib/healthMath';

interface HumanBodyModelProps {
  profile: UserProfile | null;
  selectedSystem: BodySystemId;
  hoveredSystem: BodySystemId | null;
  onSelectSystem: (id: BodySystemId) => void;
  onHoverSystem: (id: BodySystemId | null) => void;
  shellOpacity: number;
  isolateSelected: boolean;
  userHeartRateBpm?: number;
  showHotspots: boolean;
}

const SHELL_TONES: Record<AvatarTone, string> = {
  ivory: '#EDE7DD',
  sand: '#DFCBB2',
  slate: '#B8C6CB',
  bronze: '#B89578',
};

export function HumanBodyModel({
  profile,
  selectedSystem,
  hoveredSystem,
  onSelectSystem,
  onHoverSystem,
  shellOpacity,
  isolateSelected,
  userHeartRateBpm,
  showHotspots,
}: HumanBodyModelProps) {
  const rootRef = useRef<THREE.Group>(null);
  const heartRef = useRef<THREE.Group>(null);
  const lungsRef = useRef<THREE.Group>(null);
  const chestShellRef = useRef<THREE.Mesh>(null);
  const neuralPulseRef = useRef<THREE.Mesh>(null);

  // Approximate visual personalization (educational presentation only)
  const proportions = useMemo(() => {
    const heightCm = profile?.heightCm ?? 172;
    const weightKg = profile?.weightKg ?? 68;
    const appearance: AppearancePreference =
      profile?.genderOrAppearance ?? 'neutral';
    const age = profile?.age ?? 28;
    const bmi = calculateBmi(weightKg, heightCm) || 22.5;

    const heightScale = THREE.MathUtils.clamp(heightCm / 172, 0.86, 1.15);
    const volumeScale = THREE.MathUtils.clamp(
      0.86 + (bmi - 18) * 0.025,
      0.84,
      1.28
    );

    const shoulderMult =
      appearance === 'masculine'
        ? 1.1
        : appearance === 'feminine'
          ? 0.92
          : 1.0;
    const hipMult =
      appearance === 'feminine'
        ? 1.08
        : appearance === 'masculine'
          ? 0.94
          : 1.0;
    const waistMult =
      appearance === 'feminine'
        ? 0.88
        : appearance === 'masculine'
          ? 0.98
          : 0.93;

    // Subtle posture tilt for older age profiles (strictly visual)
    const postureTilt = age >= 60 ? 0.035 : 0.01;
    const shellColor = SHELL_TONES[profile?.avatarTone ?? 'sand'];

    return {
      heightScale,
      volumeScale,
      shoulderMult,
      hipMult,
      waistMult,
      postureTilt,
      shellColor,
    };
  }, [profile]);

  // Sculpted torso profile via LatheGeometry for smooth medical silhouette
  const torsoGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, -0.34),
      new THREE.Vector2(0.15 * proportions.hipMult, -0.31),
      new THREE.Vector2(0.165 * proportions.hipMult, -0.2),
      new THREE.Vector2(0.135 * proportions.waistMult, -0.02),
      new THREE.Vector2(0.16 * proportions.volumeScale, 0.14),
      new THREE.Vector2(0.195 * proportions.shoulderMult, 0.28),
      new THREE.Vector2(0.11, 0.34),
      new THREE.Vector2(0.055, 0.38),
      new THREE.Vector2(0.01, 0.4),
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, [proportions]);

  // Smooth idle, heartbeat, breathing, and neural pulse animations
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Gentle idle breathing sway on body root
    if (rootRef.current) {
      rootRef.current.rotation.y = Math.sin(t * 0.35) * 0.04;
      rootRef.current.position.y = -0.82 + Math.sin(t * 1.1) * 0.005;
    }

    // Smooth double-peak lub-dub heartbeat (illustrative unless user supplied HR)
    if (heartRef.current) {
      const bpm =
        userHeartRateBpm && userHeartRateBpm > 35 && userHeartRateBpm < 210
          ? userHeartRateBpm
          : 68;
      const beatPeriod = 60 / bpm;
      const phase = (t % beatPeriod) / beatPeriod;
      const lub = Math.exp(-Math.pow((phase - 0.12) / 0.055, 2));
      const dub = 0.62 * Math.exp(-Math.pow((phase - 0.27) / 0.05, 2));
      const pulse = 1 + 0.1 * (lub + dub);
      heartRef.current.scale.set(pulse, pulse, pulse);
    }

    // Gentle respiratory expansion (~14 breaths/min)
    const breath = 0.5 + 0.5 * Math.sin(t * 1.45);
    if (lungsRef.current) {
      const lx = 1 + breath * 0.065;
      const ly = 1 + breath * 0.035;
      lungsRef.current.scale.set(lx, ly, 1 + breath * 0.075);
    }
    if (chestShellRef.current) {
      chestShellRef.current.scale.z = 0.8 + breath * 0.03;
    }

    // Traveling neural impulse along spinal cord
    if (neuralPulseRef.current) {
      const cycle = (t * 0.55) % 1;
      neuralPulseRef.current.position.y = 1.48 - cycle * 0.72;
      const mat = neuralPulseRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.2 + Math.sin(t * 5) * 0.4;
    }
  });

  const getSystemOpacity = (id: BodySystemId, base = 0.92) => {
    const isActive = selectedSystem === id || hoveredSystem === id;
    if (isActive) return 0.98;
    if (isolateSelected) return 0.15;
    return base;
  };

  const getEmissiveIntensity = (id: BodySystemId) => {
    if (selectedSystem === id) return 0.75;
    if (hoveredSystem === id) return 0.55;
    return 0.2;
  };

  const bindSystemEvents = (id: BodySystemId) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelectSystem(id);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      onHoverSystem(id);
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'auto';
      onHoverSystem(null);
    },
  });

  const limbWidth = 0.94 + (proportions.volumeScale - 1) * 0.65;

  return (
    <group
      ref={rootRef}
      scale={[
        proportions.volumeScale * 0.98,
        proportions.heightScale,
        proportions.volumeScale * 0.98,
      ]}
      rotation={[proportions.postureTilt, 0, 0]}
    >
      {/* ===================== OUTER TRANSLUCENT HUMAN SILHOUETTE ===================== */}
      <group>
        {/* Cranium & Jaw */}
        <mesh position={[0, 1.56, 0.01]}>
          <sphereGeometry args={[0.115, 32, 32]} />
          <meshPhysicalMaterial
            color={proportions.shellColor}
            transparent
            opacity={shellOpacity}
            roughness={0.28}
            metalness={0.05}
            clearcoat={0.6}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 1.47, 0.025]} scale={[0.85, 0.9, 0.9]}>
          <sphereGeometry args={[0.088, 24, 24]} />
          <meshPhysicalMaterial
            color={proportions.shellColor}
            transparent
            opacity={shellOpacity}
            roughness={0.3}
            depthWrite={false}
          />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 1.37, 0]}>
          <cylinderGeometry args={[0.052, 0.064, 0.14, 24]} />
          <meshPhysicalMaterial
            color={proportions.shellColor}
            transparent
            opacity={shellOpacity}
            roughness={0.3}
            depthWrite={false}
          />
        </mesh>

        {/* Sculpted Torso */}
        <mesh
          ref={chestShellRef}
          geometry={torsoGeometry}
          position={[0, 0.96, 0]}
          scale={[1.05, 1, 0.8]}
        >
          <meshPhysicalMaterial
            color={proportions.shellColor}
            transparent
            opacity={shellOpacity}
            roughness={0.26}
            metalness={0.04}
            clearcoat={0.5}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Left & Right Arms */}
        {([-1, 1] as const).map((side) => {
          const shoulderX = side * (0.22 * proportions.shoulderMult);
          return (
            <group key={`arm-shell-${side}`}>
              {/* Shoulder cap */}
              <mesh position={[shoulderX, 1.21, 0]}>
                <sphereGeometry args={[0.058 * limbWidth, 20, 20]} />
                <meshPhysicalMaterial
                  color={proportions.shellColor}
                  transparent
                  opacity={shellOpacity}
                  depthWrite={false}
                />
              </mesh>
              {/* Upper arm */}
              <mesh
                position={[shoulderX + side * 0.03, 1.03, 0]}
                rotation={[0, 0, side * -0.11]}
              >
                <capsuleGeometry args={[0.044 * limbWidth, 0.24, 12, 20]} />
                <meshPhysicalMaterial
                  color={proportions.shellColor}
                  transparent
                  opacity={shellOpacity}
                  depthWrite={false}
                />
              </mesh>
              {/* Forearm */}
              <mesh
                position={[shoulderX + side * 0.065, 0.76, 0.025]}
                rotation={[-0.12, 0, side * -0.07]}
              >
                <capsuleGeometry args={[0.036 * limbWidth, 0.24, 12, 20]} />
                <meshPhysicalMaterial
                  color={proportions.shellColor}
                  transparent
                  opacity={shellOpacity}
                  depthWrite={false}
                />
              </mesh>
              {/* Hand */}
              <mesh
                position={[shoulderX + side * 0.08, 0.58, 0.045]}
                scale={[0.8, 1.3, 0.55]}
              >
                <sphereGeometry args={[0.036, 16, 16]} />
                <meshPhysicalMaterial
                  color={proportions.shellColor}
                  transparent
                  opacity={shellOpacity}
                  depthWrite={false}
                />
              </mesh>
            </group>
          );
        })}

        {/* Left & Right Legs */}
        {([-1, 1] as const).map((side) => {
          const hipX = side * (0.105 * proportions.hipMult);
          return (
            <group key={`leg-shell-${side}`}>
              {/* Thigh */}
              <mesh
                position={[hipX, 0.42, 0]}
                rotation={[0, 0, side * 0.03]}
              >
                <capsuleGeometry args={[0.068 * limbWidth, 0.34, 12, 24]} />
                <meshPhysicalMaterial
                  color={proportions.shellColor}
                  transparent
                  opacity={shellOpacity}
                  depthWrite={false}
                />
              </mesh>
              {/* Calf */}
              <mesh position={[hipX * 0.95, 0.02, -0.01]}>
                <capsuleGeometry args={[0.048 * limbWidth, 0.35, 12, 24]} />
                <meshPhysicalMaterial
                  color={proportions.shellColor}
                  transparent
                  opacity={shellOpacity}
                  depthWrite={false}
                />
              </mesh>
              {/* Foot */}
              <mesh position={[hipX * 0.95, -0.21, 0.045]} scale={[0.9, 0.5, 1.8]}>
                <sphereGeometry args={[0.046, 16, 16]} />
                <meshPhysicalMaterial
                  color={proportions.shellColor}
                  transparent
                  opacity={shellOpacity}
                  depthWrite={false}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* ===================== 1. NEURAL / NERVOUS SYSTEM ===================== */}
      <group {...bindSystemEvents('neural')}>
        {/* Dual Brain Hemispheres */}
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`brain-${side}`}
            position={[side * 0.034, 1.57, 0.005]}
            scale={[0.95, 1.02, 1.25]}
          >
            <sphereGeometry args={[0.047, 24, 24]} />
            <meshStandardMaterial
              color={BODY_SYSTEMS.neural.color}
              emissive={BODY_SYSTEMS.neural.color}
              emissiveIntensity={getEmissiveIntensity('neural')}
              roughness={0.35}
              transparent
              opacity={getSystemOpacity('neural')}
            />
          </mesh>
        ))}
        {/* Cerebellum & Brainstem */}
        <mesh position={[0, 1.49, -0.02]}>
          <cylinderGeometry args={[0.016, 0.012, 0.11, 16]} />
          <meshStandardMaterial
            color={BODY_SYSTEMS.neural.color}
            emissive={BODY_SYSTEMS.neural.color}
            emissiveIntensity={getEmissiveIntensity('neural')}
            transparent
            opacity={getSystemOpacity('neural')}
          />
        </mesh>
        {/* Spinal Cord */}
        <mesh position={[0, 1.06, -0.055]}>
          <cylinderGeometry args={[0.011, 0.008, 0.78, 16]} />
          <meshStandardMaterial
            color={BODY_SYSTEMS.neural.color}
            emissive={BODY_SYSTEMS.neural.color}
            emissiveIntensity={getEmissiveIntensity('neural') + 0.15}
            transparent
            opacity={getSystemOpacity('neural')}
          />
        </mesh>
        {/* Synaptic Signal Pulse */}
        <mesh ref={neuralPulseRef} position={[0, 1.3, -0.055]}>
          <sphereGeometry args={[0.018, 16, 16]} />
          <meshStandardMaterial
            color="#9BC3D4"
            emissive="#9BC3D4"
            emissiveIntensity={1.2}
            transparent
            opacity={getSystemOpacity('neural')}
          />
        </mesh>
        {/* Brachial & Sciatic Nerve Filaments */}
        {([-1, 1] as const).map((side) => (
          <group key={`nerve-branch-${side}`}>
            <mesh
              position={[side * 0.12, 1.23, -0.02]}
              rotation={[0, 0, side * 1.15]}
            >
              <cylinderGeometry args={[0.005, 0.004, 0.22, 8]} />
              <meshStandardMaterial
                color={BODY_SYSTEMS.neural.color}
                emissive={BODY_SYSTEMS.neural.color}
                emissiveIntensity={getEmissiveIntensity('neural')}
                transparent
                opacity={getSystemOpacity('neural', 0.8)}
              />
            </mesh>
            <mesh
              position={[side * 0.08, 0.56, -0.02]}
              rotation={[0, 0, side * 0.18]}
            >
              <cylinderGeometry args={[0.005, 0.003, 0.34, 8]} />
              <meshStandardMaterial
                color={BODY_SYSTEMS.neural.color}
                emissive={BODY_SYSTEMS.neural.color}
                emissiveIntensity={getEmissiveIntensity('neural')}
                transparent
                opacity={getSystemOpacity('neural', 0.75)}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* ===================== 2. CARDIOVASCULAR SYSTEM ===================== */}
      <group {...bindSystemEvents('cardiovascular')}>
        {/* Animated Anatomical Heart */}
        <group ref={heartRef} position={[0.028, 1.07, 0.032]} rotation={[0.1, 0, 0.25]}>
          <mesh scale={[1, 1.25, 0.9]}>
            <sphereGeometry args={[0.044, 24, 24]} />
            <meshStandardMaterial
              color={BODY_SYSTEMS.cardiovascular.color}
              emissive={BODY_SYSTEMS.cardiovascular.color}
              emissiveIntensity={getEmissiveIntensity('cardiovascular') + 0.2}
              roughness={0.3}
              transparent
              opacity={getSystemOpacity('cardiovascular')}
            />
          </mesh>
          {/* Left ventricle apex */}
          <mesh position={[0.015, -0.036, 0.008]} rotation={[0, 0, -0.4]}>
            <coneGeometry args={[0.028, 0.055, 20]} />
            <meshStandardMaterial
              color="#954844"
              emissive={BODY_SYSTEMS.cardiovascular.color}
              emissiveIntensity={getEmissiveIntensity('cardiovascular')}
              transparent
              opacity={getSystemOpacity('cardiovascular')}
            />
          </mesh>
        </group>

        {/* Aortic Arch & Descending Aorta */}
        <mesh position={[0.01, 1.15, 0.01]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.035, 0.009, 12, 24, Math.PI]} />
          <meshStandardMaterial
            color={BODY_SYSTEMS.cardiovascular.color}
            emissive={BODY_SYSTEMS.cardiovascular.color}
            emissiveIntensity={getEmissiveIntensity('cardiovascular')}
            transparent
            opacity={getSystemOpacity('cardiovascular')}
          />
        </mesh>
        <mesh position={[-0.008, 0.9, -0.01]}>
          <cylinderGeometry args={[0.01, 0.008, 0.44, 14]} />
          <meshStandardMaterial
            color={BODY_SYSTEMS.cardiovascular.color}
            emissive={BODY_SYSTEMS.cardiovascular.color}
            emissiveIntensity={getEmissiveIntensity('cardiovascular')}
            transparent
            opacity={getSystemOpacity('cardiovascular')}
          />
        </mesh>
        {/* Carotid & Femoral Major Vessels */}
        {([-1, 1] as const).map((side) => (
          <group key={`vessel-${side}`}>
            <mesh position={[side * 0.022, 1.32, 0.01]}>
              <cylinderGeometry args={[0.005, 0.006, 0.24, 10]} />
              <meshStandardMaterial
                color={BODY_SYSTEMS.cardiovascular.color}
                emissive={BODY_SYSTEMS.cardiovascular.color}
                emissiveIntensity={getEmissiveIntensity('cardiovascular')}
                transparent
                opacity={getSystemOpacity('cardiovascular', 0.85)}
              />
            </mesh>
            <mesh
              position={[side * 0.082, 0.52, 0.01]}
              rotation={[0, 0, side * 0.14]}
            >
              <cylinderGeometry args={[0.006, 0.004, 0.4, 10]} />
              <meshStandardMaterial
                color={BODY_SYSTEMS.cardiovascular.color}
                emissive={BODY_SYSTEMS.cardiovascular.color}
                emissiveIntensity={getEmissiveIntensity('cardiovascular')}
                transparent
                opacity={getSystemOpacity('cardiovascular', 0.8)}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* ===================== 3. RESPIRATORY SYSTEM ===================== */}
      <group {...bindSystemEvents('respiratory')}>
        {/* Trachea */}
        <mesh position={[0, 1.27, 0.015]}>
          <cylinderGeometry args={[0.014, 0.014, 0.22, 16]} />
          <meshStandardMaterial
            color={BODY_SYSTEMS.respiratory.color}
            emissive={BODY_SYSTEMS.respiratory.color}
            emissiveIntensity={getEmissiveIntensity('respiratory')}
            transparent
            opacity={getSystemOpacity('respiratory')}
          />
        </mesh>
        {/* Animated Lungs */}
        <group ref={lungsRef} position={[0, 1.09, 0.008]}>
          {/* Right Lung (anatomical viewer left) */}
          <mesh position={[-0.072, 0, 0]} scale={[0.82, 1.48, 0.72]} rotation={[0, 0, 0.12]}>
            <sphereGeometry args={[0.078, 28, 28]} />
            <meshStandardMaterial
              color={BODY_SYSTEMS.respiratory.color}
              emissive={BODY_SYSTEMS.respiratory.color}
              emissiveIntensity={getEmissiveIntensity('respiratory')}
              roughness={0.42}
              transparent
              opacity={getSystemOpacity('respiratory', 0.86)}
            />
          </mesh>
          {/* Left Lung (slightly recessed around heart) */}
          <mesh position={[0.076, 0.006, -0.006]} scale={[0.76, 1.42, 0.7]} rotation={[0, 0, -0.12]}>
            <sphereGeometry args={[0.075, 28, 28]} />
            <meshStandardMaterial
              color={BODY_SYSTEMS.respiratory.color}
              emissive={BODY_SYSTEMS.respiratory.color}
              emissiveIntensity={getEmissiveIntensity('respiratory')}
              roughness={0.42}
              transparent
              opacity={getSystemOpacity('respiratory', 0.86)}
            />
          </mesh>
        </group>
      </group>

      {/* ===================== 4. MUSCULAR SYSTEM ===================== */}
      <group {...bindSystemEvents('muscular')}>
        {([-1, 1] as const).map((side) => (
          <group key={`muscle-${side}`}>
            {/* Pectoralis */}
            <mesh
              position={[side * 0.078, 1.15, 0.088]}
              scale={[1.15, 0.75, 0.42]}
            >
              <sphereGeometry args={[0.062, 18, 18]} />
              <meshStandardMaterial
                color={BODY_SYSTEMS.muscular.color}
                emissive={BODY_SYSTEMS.muscular.color}
                emissiveIntensity={getEmissiveIntensity('muscular')}
                roughness={0.5}
                transparent
                opacity={getSystemOpacity('muscular', 0.65)}
              />
            </mesh>
            {/* Deltoid */}
            <mesh
              position={[side * (0.205 * proportions.shoulderMult), 1.2, 0.01]}
              scale={[0.9, 1.2, 0.9]}
            >
              <sphereGeometry args={[0.044, 18, 18]} />
              <meshStandardMaterial
                color={BODY_SYSTEMS.muscular.color}
                emissive={BODY_SYSTEMS.muscular.color}
                emissiveIntensity={getEmissiveIntensity('muscular')}
                transparent
                opacity={getSystemOpacity('muscular', 0.78)}
              />
            </mesh>
            {/* Biceps */}
            <mesh
              position={[side * (0.24 * proportions.shoulderMult), 1.03, 0.01]}
              rotation={[0, 0, side * -0.11]}
            >
              <capsuleGeometry args={[0.029, 0.16, 10, 16]} />
              <meshStandardMaterial
                color={BODY_SYSTEMS.muscular.color}
                emissive={BODY_SYSTEMS.muscular.color}
                emissiveIntensity={getEmissiveIntensity('muscular')}
                transparent
                opacity={getSystemOpacity('muscular', 0.75)}
              />
            </mesh>
            {/* Quadriceps */}
            <mesh
              position={[side * (0.105 * proportions.hipMult), 0.44, 0.02]}
              rotation={[0, 0, side * 0.03]}
            >
              <capsuleGeometry args={[0.045, 0.25, 10, 18]} />
              <meshStandardMaterial
                color={BODY_SYSTEMS.muscular.color}
                emissive={BODY_SYSTEMS.muscular.color}
                emissiveIntensity={getEmissiveIntensity('muscular')}
                transparent
                opacity={getSystemOpacity('muscular', 0.76)}
              />
            </mesh>
            {/* Gastrocnemius / Calf */}
            <mesh position={[side * (0.1 * proportions.hipMult), 0.06, -0.02]}>
              <capsuleGeometry args={[0.032, 0.21, 10, 16]} />
              <meshStandardMaterial
                color={BODY_SYSTEMS.muscular.color}
                emissive={BODY_SYSTEMS.muscular.color}
                emissiveIntensity={getEmissiveIntensity('muscular')}
                transparent
                opacity={getSystemOpacity('muscular', 0.76)}
              />
            </mesh>
          </group>
        ))}
        {/* Rectus Abdominis Core Segments */}
        {[0.96, 0.89, 0.82].map((y, idx) => (
          <group key={`abs-${idx}`}>
            {([-1, 1] as const).map((side) => (
              <mesh
                key={`ab-${idx}-${side}`}
                position={[side * 0.032, y, 0.092]}
                scale={[0.9, 0.75, 0.38]}
              >
                <sphereGeometry args={[0.026, 14, 14]} />
                <meshStandardMaterial
                  color={BODY_SYSTEMS.muscular.color}
                  emissive={BODY_SYSTEMS.muscular.color}
                  emissiveIntensity={getEmissiveIntensity('muscular')}
                  transparent
                  opacity={getSystemOpacity('muscular', 0.6)}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ===================== 5. SKELETAL SYSTEM ===================== */}
      <group {...bindSystemEvents('skeletal')}>
        {/* Vertebral Column */}
        {Array.from({ length: 16 }).map((_, idx) => (
          <mesh key={`vert-${idx}`} position={[0, 1.32 - idx * 0.04, -0.055]}>
            <cylinderGeometry args={[0.019, 0.02, 0.025, 14]} />
            <meshStandardMaterial
              color={BODY_SYSTEMS.skeletal.color}
              emissive={BODY_SYSTEMS.skeletal.color}
              emissiveIntensity={getEmissiveIntensity('skeletal')}
              roughness={0.45}
              transparent
              opacity={getSystemOpacity('skeletal')}
            />
          </mesh>
        ))}
        {/* Thoracic Ribcage */}
        {[0, 1, 2, 3, 4].map((ribIdx) => {
          const y = 1.2 - ribIdx * 0.044;
          const r = 0.125 - Math.abs(ribIdx - 2) * 0.01;
          return (
            <mesh
              key={`rib-${ribIdx}`}
              position={[0, y, 0.005]}
              rotation={[Math.PI / 2 + 0.12, 0, 0]}
              scale={[1.1, 0.78, 1]}
            >
              <torusGeometry args={[r, 0.0065, 10, 28]} />
              <meshStandardMaterial
                color={BODY_SYSTEMS.skeletal.color}
                emissive={BODY_SYSTEMS.skeletal.color}
                emissiveIntensity={getEmissiveIntensity('skeletal')}
                transparent
                opacity={getSystemOpacity('skeletal', 0.85)}
              />
            </mesh>
          );
        })}
        {/* Sternum & Clavicles */}
        <mesh position={[0, 1.13, 0.095]}>
          <boxGeometry args={[0.024, 0.17, 0.012]} />
          <meshStandardMaterial
            color={BODY_SYSTEMS.skeletal.color}
            emissive={BODY_SYSTEMS.skeletal.color}
            emissiveIntensity={getEmissiveIntensity('skeletal')}
            transparent
            opacity={getSystemOpacity('skeletal')}
          />
        </mesh>
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`clavicle-${side}`}
            position={[side * 0.09, 1.26, 0.05]}
            rotation={[0, 0, side * -0.14]}
          >
            <cylinderGeometry args={[0.007, 0.007, 0.17, 10]} />
            <meshStandardMaterial
              color={BODY_SYSTEMS.skeletal.color}
              emissive={BODY_SYSTEMS.skeletal.color}
              emissiveIntensity={getEmissiveIntensity('skeletal')}
              transparent
              opacity={getSystemOpacity('skeletal')}
            />
          </mesh>
        ))}
        {/* Pelvis Ring */}
        <mesh
          position={[0, 0.67, 0]}
          rotation={[Math.PI / 2 - 0.18, 0, 0]}
          scale={[1.18, 0.65, 1]}
        >
          <torusGeometry args={[0.105 * proportions.hipMult, 0.02, 12, 24]} />
          <meshStandardMaterial
            color={BODY_SYSTEMS.skeletal.color}
            emissive={BODY_SYSTEMS.skeletal.color}
            emissiveIntensity={getEmissiveIntensity('skeletal')}
            transparent
            opacity={getSystemOpacity('skeletal')}
          />
        </mesh>
        {/* Femur & Tibia Bones */}
        {([-1, 1] as const).map((side) => {
          const hipX = side * (0.105 * proportions.hipMult);
          return (
            <group key={`leg-bone-${side}`}>
              <mesh position={[hipX, 0.42, 0]} rotation={[0, 0, side * 0.03]}>
                <cylinderGeometry args={[0.015, 0.013, 0.38, 12]} />
                <meshStandardMaterial
                  color={BODY_SYSTEMS.skeletal.color}
                  emissive={BODY_SYSTEMS.skeletal.color}
                  emissiveIntensity={getEmissiveIntensity('skeletal')}
                  transparent
                  opacity={getSystemOpacity('skeletal')}
                />
              </mesh>
              <mesh position={[hipX * 0.96, 0.21, 0.005]}>
                <sphereGeometry args={[0.022, 14, 14]} />
                <meshStandardMaterial
                  color={BODY_SYSTEMS.skeletal.color}
                  emissive={BODY_SYSTEMS.skeletal.color}
                  emissiveIntensity={getEmissiveIntensity('skeletal')}
                  transparent
                  opacity={getSystemOpacity('skeletal')}
                />
              </mesh>
              <mesh position={[hipX * 0.95, 0.01, 0]}>
                <cylinderGeometry args={[0.013, 0.01, 0.36, 12]} />
                <meshStandardMaterial
                  color={BODY_SYSTEMS.skeletal.color}
                  emissive={BODY_SYSTEMS.skeletal.color}
                  emissiveIntensity={getEmissiveIntensity('skeletal')}
                  transparent
                  opacity={getSystemOpacity('skeletal')}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* ===================== 6. DIGESTIVE SYSTEM ===================== */}
      <group {...bindSystemEvents('digestive')}>
        {/* Esophagus */}
        <mesh position={[0, 1.12, -0.015]}>
          <cylinderGeometry args={[0.009, 0.009, 0.34, 12]} />
          <meshStandardMaterial
            color={BODY_SYSTEMS.digestive.color}
            emissive={BODY_SYSTEMS.digestive.color}
            emissiveIntensity={getEmissiveIntensity('digestive')}
            transparent
            opacity={getSystemOpacity('digestive')}
          />
        </mesh>
        {/* Stomach (J-curve on left abdomen) */}
        <mesh position={[0.042, 0.91, 0.032]} rotation={[0.1, 0, -0.45]} scale={[1.15, 0.85, 0.72]}>
          <sphereGeometry args={[0.048, 22, 22]} />
          <meshStandardMaterial
            color={BODY_SYSTEMS.digestive.color}
            emissive={BODY_SYSTEMS.digestive.color}
            emissiveIntensity={getEmissiveIntensity('digestive')}
            roughness={0.42}
            transparent
            opacity={getSystemOpacity('digestive')}
          />
        </mesh>
        {/* Intestine Coils */}
        {[0, 1, 2].map((row) => (
          <mesh
            key={`gut-${row}`}
            position={[0, 0.79 - row * 0.036, 0.032]}
            rotation={[Math.PI / 2, 0, row % 2 === 0 ? 0.1 : -0.1]}
            scale={[1.22, 0.7, 1]}
          >
            <torusGeometry args={[0.048 - row * 0.005, 0.014, 12, 24]} />
            <meshStandardMaterial
              color={BODY_SYSTEMS.digestive.color}
              emissive={BODY_SYSTEMS.digestive.color}
              emissiveIntensity={getEmissiveIntensity('digestive')}
              roughness={0.45}
              transparent
              opacity={getSystemOpacity('digestive')}
            />
          </mesh>
        ))}
      </group>

      {/* ===================== INTERACTIVE HOTSPOTS ===================== */}
      {showHotspots &&
        BODY_SYSTEM_ORDER.map((id) => {
          const meta = BODY_SYSTEMS[id];
          const isSelected = selectedSystem === id;
          const isHovered = hoveredSystem === id;
          return (
            <group key={`hotspot-${id}`} position={meta.hotspotPosition}>
              <mesh
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSystem(id);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'pointer';
                  onHoverSystem(id);
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'auto';
                  onHoverSystem(null);
                }}
              >
                <sphereGeometry args={[isSelected ? 0.026 : 0.019, 16, 16]} />
                <meshStandardMaterial
                  color="#FFFFFF"
                  emissive={meta.color}
                  emissiveIntensity={isSelected ? 1.8 : 1.0}
                />
              </mesh>
              <Html center distanceFactor={2.6} style={{ pointerEvents: 'none' }}>
                <div
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide whitespace-nowrap transition-all duration-200 shadow-sm border ${
                    isSelected
                      ? 'bg-[#172D33] text-[#EAE5DC] border-[#C9AD89] scale-105'
                      : isHovered
                        ? 'bg-white/95 text-[#172D33] border-[#172D33]/25 scale-105'
                        : 'bg-white/80 text-[#34464A] border-[#172D33]/15 opacity-85'
                  }`}
                >
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full mr-1 align-middle"
                    style={{ backgroundColor: meta.color }}
                  />
                  {meta.shortName}
                </div>
              </Html>
            </group>
          );
        })}
    </group>
  );
}
