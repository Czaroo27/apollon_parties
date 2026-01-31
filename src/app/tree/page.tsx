"use client";

import { useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  useGLTF,
  Environment,
  ContactShadows,
  Center,
  OrbitControls,
} from "@react-three/drei";
import { Group, Mesh, MeshStandardMaterial } from "three";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";

function Model() {
  const { scene } = useGLTF("/logo.glb");
  const groupRef = useRef<Group>(null);

  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material instanceof MeshStandardMaterial) {
          child.material.metalness = 0.8;
          child.material.roughness = 0.2;
          child.material.envMapIntensity = 1.5;
        }
      }
    });
  }, [scene]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.5;
    groupRef.current.position.y = Math.sin(t * 1.5) * 0.05;
  });

  return (
    <group ref={groupRef}>
      <Center rotation={[Math.PI / 2, 0, 0]}>
        <primitive object={scene} scale={1.5} />
      </Center>
    </group>
  );
}

useGLTF.preload("/logo.glb");

export default function Logo3D() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <Canvas
      style={{ width: "100vw", height: "100vh" }}
      gl={{
        antialias: true,
        toneMapping: ACESFilmicToneMapping,
        outputColorSpace: SRGBColorSpace,
        alpha: true,
        powerPreference: "high-performance",
      }}
      camera={{ position: [0, 0, 5], fov: 45 }}
      dpr={[1, 2]}
      shadows
    >
      <color attach='background' args={["#0a0a0a"]} />
      <fog attach='fog' args={["#0a0a0a", 5, 15]} />
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-5, 5, -5]} intensity={0.5} />
      <spotLight
        position={[0, 10, 0]}
        intensity={1}
        angle={0.3}
        penumbra={1}
        castShadow
      />
      <pointLight position={[0, 0, 3]} intensity={0.5} color='#ffffff' />
      <Environment preset='studio' />
      <Model />
      <ContactShadows
        position={[0, -1.5, 0]}
        opacity={0.6}
        scale={10}
        blur={2.5}
        far={4}
        color='#000000'
      />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        maxPolarAngle={Math.PI / 2}
        minPolarAngle={Math.PI / 3}
      />
    </Canvas>
  );
}
