"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere, Stars } from "@react-three/drei";
import * as THREE from "three";

/* ===== Glowing Orb with Distortion ===== */
function GlowOrb({
  position,
  color,
  speed = 1,
  size = 1,
}: {
  position: [number, number, number];
  color: string;
  speed?: number;
  size?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2 * speed;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3 * speed;
    }
  });

  return (
    <Float speed={speed * 1.5} rotationIntensity={0.3} floatIntensity={0.8}>
      <mesh ref={meshRef} position={position}>
        <Sphere args={[size, 64, 64]}>
          <MeshDistortMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.4}
            roughness={0.2}
            metalness={0.8}
            distort={0.4}
            speed={speed * 2}
            transparent
            opacity={0.7}
          />
        </Sphere>
      </mesh>
    </Float>
  );
}

/* ===== Floating Particles ===== */
function FloatingParticles({ count = 200 }: { count?: number }) {
  const points = useRef<THREE.Points>(null!);
  const geoRef = useRef<THREE.BufferGeometry>(null!);

  const particlesPosition = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return positions;
  }, [count]);

  useMemo(() => {
    if (geoRef.current) {
      geoRef.current.setAttribute(
        "position",
        new THREE.BufferAttribute(particlesPosition, 3)
      );
    }
  }, [particlesPosition]);

  useFrame((state) => {
    if (points.current) {
      points.current.rotation.y = state.clock.elapsedTime * 0.03;
      points.current.rotation.x = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry ref={geoRef}>
        <bufferAttribute
          args={[particlesPosition, 3]}
          attach="attributes-position"
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        color="#7c3aed"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

/* ===== Rotating Ring (Blockchain Symbol) ===== */
function BlockchainRing({
  radius = 2.5,
  color = "#06b6d4",
}: {
  radius?: number;
  color?: string;
}) {
  const ringRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.x = Math.PI / 2 + Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <mesh ref={ringRef} position={[0, 0, 0]}>
      <torusGeometry args={[radius, 0.02, 16, 100]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
        transparent
        opacity={0.6}
      />
    </mesh>
  );
}

/* ===== Hexagonal Grid Effect ===== */
function HexGrid() {
  const gridRef = useRef<THREE.Group>(null!);

  const hexPositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    for (let i = -3; i <= 3; i++) {
      for (let j = -3; j <= 3; j++) {
        const x = i * 1.5 + (j % 2 === 0 ? 0 : 0.75);
        const z = j * 1.3;
        if (Math.sqrt(x * x + z * z) < 4) {
          positions.push([x, -2, z]);
        }
      }
    }
    return positions;
  }, []);

  useFrame((state) => {
    if (gridRef.current) {
      gridRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <group ref={gridRef}>
      {hexPositions.map((pos, i) => (
        <mesh key={i} position={pos} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.3, 6]} />
          <meshStandardMaterial
            color="#7c3aed"
            emissive="#7c3aed"
            emissiveIntensity={0.1}
            transparent
            opacity={0.08 + Math.random() * 0.05}
            wireframe
          />
        </mesh>
      ))}
    </group>
  );
}

/* ===== Main Hero 3D Scene ===== */
export default function HeroScene() {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.15} />
        <pointLight position={[5, 5, 5]} intensity={0.8} color="#7c3aed" />
        <pointLight position={[-5, -3, 3]} intensity={0.4} color="#06b6d4" />
        <pointLight position={[0, 3, -5]} intensity={0.3} color="#f59e0b" />

        {/* Stars background */}
        <Stars
          radius={50}
          depth={50}
          count={2000}
          factor={3}
          saturation={0}
          fade
          speed={0.5}
        />

        {/* Blockchain Rings */}
        <BlockchainRing radius={2.5} color="#7c3aed" />
        <BlockchainRing radius={3.2} color="#06b6d4" />

        {/* Central Orb (Vault) */}
        <GlowOrb position={[0, 0, 0]} color="#7c3aed" size={0.8} speed={0.5} />

        {/* Satellite Orbs */}
        <GlowOrb position={[3, 1.5, -1]} color="#06b6d4" size={0.3} speed={1.2} />
        <GlowOrb position={[-2.5, -1, 1]} color="#f59e0b" size={0.25} speed={0.8} />
        <GlowOrb position={[1.5, -2, 2]} color="#10b981" size={0.2} speed={1.5} />

        {/* Particles */}
        <FloatingParticles count={300} />

        {/* Hex Grid Floor */}
        <HexGrid />
      </Canvas>
    </div>
  );
}
