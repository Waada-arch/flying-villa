'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

interface AIOrbProps {
  isProcessing?: boolean;
}

export default function AIOrb({ isProcessing = false }: AIOrbProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const ringsRef = useRef<THREE.Group>(null);

  const speed = isProcessing ? 2.5 : 0.5;
  const distort = isProcessing ? 0.5 : 0.3;
  const emissiveIntensity = isProcessing ? 1.5 : 0.6;

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (meshRef.current) {
      meshRef.current.rotation.y = t * speed * 0.3;
      meshRef.current.rotation.x = Math.sin(t * 0.5) * 0.1;
      const scale = 1 + Math.sin(t * (isProcessing ? 3 : 1.5)) * (isProcessing ? 0.08 : 0.03);
      meshRef.current.scale.setScalar(scale);
    }

    if (glowRef.current) {
      const glowScale = 1.4 + Math.sin(t * 2) * (isProcessing ? 0.15 : 0.05);
      glowRef.current.scale.setScalar(glowScale);
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.08 + Math.sin(t * 2) * 0.04;
    }

    if (ringsRef.current) {
      ringsRef.current.rotation.z = t * 0.4;
      ringsRef.current.rotation.x = t * 0.2;
    }
  });

  const ringGeometry = useMemo(() => {
    return new THREE.TorusGeometry(1.6, 0.015, 16, 100);
  }, []);

  return (
    <group>
      {/* ---- Core Orb ---- */}
      <Sphere ref={meshRef} args={[0.8, 64, 64]}>
        <MeshDistortMaterial
          color="#2563eb"
          emissive="#7c3aed"
          emissiveIntensity={emissiveIntensity}
          roughness={0.2}
          metalness={0.8}
          distort={distort}
          speed={speed * 2}
          transparent
          opacity={0.9}
        />
      </Sphere>

      {/* ---- Outer Glow ---- */}
      <Sphere ref={glowRef} args={[1, 32, 32]}>
        <meshBasicMaterial
          color="#3b82f6"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* ---- Orbital Rings ---- */}
      <group ref={ringsRef}>
        <mesh geometry={ringGeometry} rotation={[Math.PI / 2, 0, 0]}>
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.3} />
        </mesh>
        <mesh geometry={ringGeometry} rotation={[Math.PI / 3, Math.PI / 4, 0]}>
          <meshBasicMaterial color="#8b5cf6" transparent opacity={0.2} />
        </mesh>
        <mesh geometry={ringGeometry} rotation={[Math.PI / 6, -Math.PI / 3, 0]} scale={1.15}>
          <meshBasicMaterial color="#f5c451" transparent opacity={0.15} />
        </mesh>
      </group>

      {/* ---- Point Light ---- */}
      <pointLight
        color="#2563eb"
        intensity={isProcessing ? 4 : 1.5}
        distance={8}
        decay={2}
      />
    </group>
  );
}
