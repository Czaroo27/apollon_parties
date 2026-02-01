"use client";

import { useRef, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  useGLTF,
  Environment,
  ContactShadows,
  Center,
  OrbitControls,
} from "@react-three/drei";
import { Group, Mesh, MeshStandardMaterial } from "three";

function Model() {
  const { scene } = useGLTF("/logo.glb");
  const groupRef = useRef<Group>(null);

  useEffect(() => {
    console.log("Model loaded:", scene);
    scene.traverse((child) => {
      if (child instanceof Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material instanceof MeshStandardMaterial) {
          child.material.metalness = 0.9;
          child.material.roughness = 0.1;
          child.material.envMapIntensity = 2.5;
          child.material.emissive.set(0xffffff);
          child.material.emissiveIntensity = 0.2;
          child.material.needsUpdate = true;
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

export const Logo3D = () => {
  return (
    <div className='w-full h-full bg-black'>
      <Canvas
        style={{ width: "100%", height: "100%" }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 5], fov: 45, near: 0.1, far: 1000 }}
        dpr={[1, 2]}
        shadows
        onCreated={({ gl }) => {
          console.log("Canvas created");
          gl.setClearColor("#000000");
        }}
      >
        <color attach='background' args={["#000000"]} />
        <Suspense fallback={null}>
          <ambientLight intensity={1.5} />
          <directionalLight
            position={[5, 5, 5]}
            intensity={3}
            color='#ffffff'
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight
            position={[-5, 5, -5]}
            intensity={2}
            color='#ffffff'
          />
          <spotLight
            position={[0, 10, 0]}
            intensity={2}
            angle={0.5}
            penumbra={1}
            color='#ffffff'
            castShadow
          />
          <pointLight position={[0, 0, 5]} intensity={2} color='#ffffff' />
          <pointLight position={[5, 0, 0]} intensity={1} color='#ffffff' />
          <pointLight position={[-5, 0, 0]} intensity={1} color='#ffffff' />
          <Environment preset='studio' />
          <Model />
          <ContactShadows
            position={[0, -1.5, 0]}
            opacity={0.4}
            scale={10}
            blur={2}
            far={4}
            color='#ffffff'
          />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={false}
            maxPolarAngle={Math.PI / 2}
            minPolarAngle={Math.PI / 3}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};
