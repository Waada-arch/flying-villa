'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const PARTICLE_COUNT = 80;
const NODE_COUNT = 6;
const FIELD_RADIUS = 5;

export default function ThreeScene({ isProcessing = false }: { isProcessing?: boolean }) {
  return (
    <>
      <ambientLight intensity={0.15} />
      <ParticleField isProcessing={isProcessing} />
      <FloatingNodes isProcessing={isProcessing} />
      <ConnectionLines isProcessing={isProcessing} />
    </>
  );
}

// ---- Particle Field ----
function ParticleField({ isProcessing }: { isProcessing: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const col = new Float32Array(PARTICLE_COUNT * 3);

    const blue = new THREE.Color('#3b82f6');
    const purple = new THREE.Color('#8b5cf6');

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * FIELD_RADIUS * 2;
      pos[i3 + 1] = (Math.random() - 0.5) * FIELD_RADIUS * 2;
      pos[i3 + 2] = (Math.random() - 0.5) * FIELD_RADIUS;

      const c = Math.random() > 0.5 ? blue : purple;
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }

    return { positions: pos, colors: col };
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.getElapsedTime();
    const speed = isProcessing ? 0.4 : 0.1;

    const posAttr = pointsRef.current.geometry.attributes.position;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const x = positions[i3];
      const y = positions[i3 + 1];
      posAttr.setY(i, y + Math.sin(t * speed + x * 0.5) * 0.3);
    }
    posAttr.needsUpdate = true;

    pointsRef.current.rotation.y = t * 0.02;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions.slice(), 3]}
          count={PARTICLE_COUNT}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
          count={PARTICLE_COUNT}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ---- Floating Nodes ----
function FloatingNodes({ isProcessing }: { isProcessing: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  const nodePositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const angle = (i / NODE_COUNT) * Math.PI * 2;
      const r = 2.5 + Math.random() * 1.5;
      positions.push([
        Math.cos(angle) * r,
        (Math.random() - 0.5) * 3,
        Math.sin(angle) * r * 0.5 - 1,
      ]);
    }
    return positions;
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    groupRef.current.children.forEach((child, i) => {
      const base = nodePositions[i];
      if (!base) return;
      child.position.y = base[1] + Math.sin(t * 0.5 + i) * 0.4;
      const scale = isProcessing
        ? 1 + Math.sin(t * 3 + i * 2) * 0.3
        : 1 + Math.sin(t * 0.8 + i) * 0.1;
      child.scale.setScalar(scale);
    });
  });

  return (
    <group ref={groupRef}>
      {nodePositions.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial
            color={i % 2 === 0 ? '#3b82f6' : '#8b5cf6'}
            transparent
            opacity={0.7}
          />
          <pointLight
            color={i % 2 === 0 ? '#3b82f6' : '#8b5cf6'}
            intensity={isProcessing ? 1.5 : 0.5}
            distance={3}
            decay={2}
          />
        </mesh>
      ))}
    </group>
  );
}

// ---- Connection Lines ----
function ConnectionLines({ isProcessing }: { isProcessing: boolean }) {
  const linesRef = useRef<THREE.Group>(null);

  const lineData = useMemo(() => {
    const pairs: { points: THREE.Vector3[]; color: string }[] = [];
    const count = 8;
    for (let i = 0; i < count; i++) {
      const angle1 = (i / count) * Math.PI * 2;
      const angle2 = ((i + 2) / count) * Math.PI * 2;
      const r1 = 2 + Math.random();
      const r2 = 2 + Math.random();

      const start = new THREE.Vector3(
        Math.cos(angle1) * r1,
        (Math.random() - 0.5) * 2,
        Math.sin(angle1) * r1 * 0.5 - 1
      );
      const end = new THREE.Vector3(
        Math.cos(angle2) * r2,
        (Math.random() - 0.5) * 2,
        Math.sin(angle2) * r2 * 0.5 - 1
      );

      // Create a curve through the center area
      const mid = new THREE.Vector3().lerpVectors(start, end, 0.5);
      mid.y += (Math.random() - 0.5) * 1;
      mid.z -= 0.5;

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      pairs.push({
        points: curve.getPoints(20),
        color: i % 3 === 0 ? '#f5c451' : i % 2 === 0 ? '#3b82f6' : '#8b5cf6',
      });
    }
    return pairs;
  }, []);

  useFrame((state) => {
    if (!linesRef.current) return;
    const t = state.clock.getElapsedTime();

    linesRef.current.children.forEach((child, i) => {
      const mat = (child as THREE.Line).material as THREE.LineBasicMaterial;
      mat.opacity = isProcessing
        ? 0.3 + Math.sin(t * 3 + i) * 0.3
        : 0.1 + Math.sin(t * 0.5 + i) * 0.08;
    });
  });

  return (
    <group ref={linesRef}>
      {lineData.map((line, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[new Float32Array(line.points.flatMap((p) => [p.x, p.y, p.z])), 3]}
              count={line.points.length}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color={line.color}
            transparent
            opacity={0.15}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </line>
      ))}
    </group>
  );
}
