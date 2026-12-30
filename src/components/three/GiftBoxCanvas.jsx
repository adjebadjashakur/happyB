import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { medias } from '../../data.js';

function GiftModel({ opened, reducedMotion }) {
  const { scene } = useGLTF(medias.modeles.boite.glb);
  const groupRef = useRef(null);
  const glowRef = useRef(null);

  const { model, lid } = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return { model: clone, lid: clone.getObjectByName('Lid') };
  }, [scene]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (lid) {
      const target = opened ? -1.95 : 0;
      lid.rotation.x = THREE.MathUtils.damp(lid.rotation.x, target, opened ? 3.6 : 6, delta);
      if (opened && !reducedMotion) {
        lid.rotation.z = Math.sin(t * 2.2) * 0.03 * Math.min(1, Math.abs(lid.rotation.x));
      } else {
        lid.rotation.z = 0;
      }
    }
    if (groupRef.current) {
      const rotTarget = reducedMotion ? 0 : Math.sin(t * 0.45) * 0.22;
      groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, rotTarget, 2, delta);
      const lift = opened && !reducedMotion ? Math.sin(t * 1.8) * 0.035 : 0;
      groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, lift, 3, delta);
    }
    if (glowRef.current) {
      glowRef.current.intensity = THREE.MathUtils.damp(glowRef.current.intensity, opened ? 5.5 : 0, 4, delta);
    }
  });

  return (
    <>
      <group ref={groupRef}>
        <primitive object={model} />
        {/* Lumière dorée chaude qui rayonne de l'intérieur de la boîte à l'ouverture */}
        <pointLight ref={glowRef} position={[0, 1.55, 0.15]} intensity={0} distance={7} decay={1.6} color="#FFD98E" />
      </group>
      <ContactShadows position={[0, -0.01, 0]} opacity={0.36} scale={8} blur={2.6} far={5} color="#8A3E59" resolution={256} />
    </>
  );
}

export default function GiftBoxCanvas({ opened, reducedMotion }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      shadows
      camera={{ position: [0, 2.6, 6.4], fov: 34, near: 0.1, far: 50 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.85} color="#FFF2E8" />
      <hemisphereLight args={['#FFE9F0', '#E5C8A8', 0.85]} />
      <directionalLight
        position={[4, 7, 5]}
        intensity={2.1}
        color="#FFF4DF"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={5}
        shadow-camera-bottom={-3}
      />
      <directionalLight position={[-5, 3, -4]} intensity={1.1} color="#F7B8CD" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#2B1B22']} />
        <Lightformer form="rect" intensity={3.2} color="#FFF6EA" position={[0, 5, 4]} scale={[8, 4, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#FFD6E4" position={[-5, 2, 2]} scale={[4, 5, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={2.4} color="#FCE3B0" position={[5, 3, -2]} scale={[4, 5, 1]} target={[0, 1, 0]} />
      </Environment>
      <Suspense fallback={null}>
        <GiftModel opened={opened} reducedMotion={reducedMotion} />
      </Suspense>
    </Canvas>
  );
}
