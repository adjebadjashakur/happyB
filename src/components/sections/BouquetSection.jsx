import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

import { medias, texts } from '../../data.js';
import { useStage3DSlot } from '../../context/Stage3DContext.jsx';
import { usePrefersReducedMotion } from '../../utils/motion.js';
import ErrorBoundary from '../../components/ErrorBoundary.jsx';
import SectionHeading from '../../components/SectionHeading.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';
import ShinyText from '../../components/reactbits/ShinyText.jsx';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function easeOutBack(x) {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function prepareBouquet(scene, offset, rotationY, modelScale) {
  const clone = scene.clone(true);
  clone.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  const headsGroup = clone.getObjectByName('Heads');
  const flowers = [];
  const searchRoot = headsGroup || clone;
  searchRoot.traverse((node) => {
    if (/^Flower_\d+$/.test(node.name)) {
      flowers.push({
        node,
        basePos: node.position.clone(),
        baseRot: node.rotation.clone(),
      });
    }
  });

  // Centre des fleurs pour faire éclore du cœur du bouquet vers l'extérieur
  const center = new THREE.Vector3();
  flowers.forEach((f) => center.add(f.basePos));
  if (flowers.length) center.divideScalar(flowers.length);
  const withDist = flowers.map((f) => ({ ...f, dist: f.basePos.distanceTo(center) }));
  withDist.sort((a, b) => a.dist - b.dist);
  withDist.forEach((f, i) => {
    f.delay = flowers.length > 1 ? (i / (flowers.length - 1)) * 0.55 : 0;
  });

  return { clone, flowers: withDist, offset, rotationY, modelScale };
}

const PETAL_COLORS = ['#F6B8CB', '#E88DA9', '#FCE3EB', '#D96B8C', '#F4C8D6'];

function FallingPetals({ bloomRef, count = 26 }) {
  const groupRef = useRef(null);
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.sin(i * 12.9898) * 43758.5453 % 1) * 3.6,
        y: ((i * 0.37) % 1) * 6.2,
        z: ((i * 0.61) % 1 - 0.5) * 3.2,
        speed: 0.32 + ((i * 0.17) % 0.3),
        phase: i * 1.7,
        color: PETAL_COLORS[i % PETAL_COLORS.length],
        size: 0.045 + (i % 4) * 0.012,
      })),
    [count],
  );

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const bloom = bloomRef.current;
    groupRef.current.visible = bloom > 0.25;
    if (!groupRef.current.visible) return;
    groupRef.current.children.forEach((mesh, i) => {
      const p = petals[i];
      mesh.position.y -= p.speed * delta;
      mesh.position.x = p.x + Math.sin(state.clock.elapsedTime * 1.2 + p.phase) * 0.28;
      mesh.rotation.x += delta * 1.4;
      mesh.rotation.z += delta * 0.9;
      if (mesh.position.y < -2.2) mesh.position.y = 4.0;
    });
  });

  return (
    <group ref={groupRef}>
      {petals.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]} scale={[1, 0.22, 1.5]}>
          <sphereGeometry args={[p.size, 8, 6]} />
          <meshStandardMaterial color={p.color} roughness={0.55} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function BouquetSceneContent({ bloomRef, reducedMotion }) {
  const rosesGltf = useGLTF(medias.modeles.roses.glb);
  const pivoinesGltf = useGLTF(medias.modeles.pivoines.glb);
  const rootRef = useRef(null);

  const arrangements = useMemo(() => {
    const a = prepareBouquet(rosesGltf.scene, [-0.62, -0.18, -0.12], 0.26, 0.82);
    const b = prepareBouquet(pivoinesGltf.scene, [0.62, -0.28, 0.2], -0.3, 0.78);
    return [a, b];
  }, [rosesGltf, pivoinesGltf]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const bloom = bloomRef.current;

    arrangements.forEach((arr, arrIdx) => {
      arr.flowers.forEach((f) => {
        const local = THREE.MathUtils.clamp((bloom * 1.45 - f.delay) / 0.55, 0, 1);
        const eased = easeOutBack(local);
        const scale = THREE.MathUtils.lerp(0.16, 1, Math.max(0, eased));
        f.node.scale.setScalar(scale);
        f.node.position.y = f.basePos.y - (1 - local) * 0.28;
        f.node.rotation.x = f.baseRot.x + (1 - local) * (arrIdx === 0 ? 0.55 : 0.7);
        f.node.rotation.z = f.baseRot.z + (1 - local) * (arrIdx === 0 ? -0.3 : 0.3);
      });
    });

    if (rootRef.current) {
      const targetY = reducedMotion ? 0.2 : Math.sin(t * 0.25) * 0.18 + bloom * 0.55;
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetY, 2.5, delta);
    }
  });

  return (
    <>
      <group ref={rootRef} position={[0, -0.15, 0]}>
        {arrangements.map((arr, i) => (
          <group key={i} position={arr.offset} rotation={[0.06, arr.rotationY, 0]} scale={arr.modelScale}>
            <primitive object={arr.clone} />
          </group>
        ))}
      </group>
      {!reducedMotion ? <FallingPetals bloomRef={bloomRef} /> : null}
      <ContactShadows position={[0, -2.05, 0]} opacity={0.28} scale={10} blur={2.8} far={5} color="#6E3348" resolution={256} />
    </>
  );
}

function BouquetCanvas({ bloomRef, reducedMotion }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      shadows
      camera={{ position: [0, 1.65, 7.6], fov: 34, near: 0.1, far: 50 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.85} color="#FFF4EC" />
      <hemisphereLight args={['#FFE6EE', '#D9BFA4', 0.9]} />
      <directionalLight position={[4, 6, 5]} intensity={2.0} color="#FFF3DE" />
      <directionalLight position={[-5, 4, -3]} intensity={1.2} color="#F7B2C8" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#312029']} />
        <Lightformer form="rect" intensity={2.8} color="#FFF7EC" position={[0, 5, 4]} scale={[8, 5, 1]} target={[0, 0.5, 0]} />
        <Lightformer form="rect" intensity={2.0} color="#FFCEDF" position={[-5, 2, 2]} scale={[4, 6, 1]} target={[0, 0.5, 0]} />
        <Lightformer form="rect" intensity={2.0} color="#FBE1A6" position={[5, 3, -1]} scale={[4, 6, 1]} target={[0, 0.5, 0]} />
      </Environment>
      <Suspense fallback={null}>
        <BouquetSceneContent bloomRef={bloomRef} reducedMotion={reducedMotion} />
      </Suspense>
    </Canvas>
  );
}

function BouquetPoster({ progress }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="petal-fall"
            style={{
              left: `${8 + i * 7.5}%`,
              width: `${10 + (i % 3) * 3}px`,
              height: `${14 + (i % 4) * 3}px`,
              animationDelay: `${(i * 0.7) % 6}s`,
              animationDuration: `${7 + (i % 4)}s`,
            }}
          />
        ))}
      </div>
      <img
        src={medias.modeles.roses.png}
        alt={texts.bouquet.legendeRoses}
        loading="lazy"
        decoding="async"
        style={{ transform: `scale(${0.86 + progress * 0.14})` }}
        className="absolute left-[2%] top-[8%] h-[86%] w-[64%] object-contain drop-shadow-lg transition-transform duration-300"
      />
      <img
        src={medias.modeles.pivoines.png}
        alt={texts.bouquet.legendePivoines}
        loading="lazy"
        decoding="async"
        style={{ transform: `scale(${0.86 + progress * 0.14})` }}
        className="absolute bottom-[4%] right-[2%] h-[86%] w-[64%] object-contain drop-shadow-lg transition-transform duration-300"
      />
    </div>
  );
}

export default function BouquetSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const bloomRef = useRef(0);
  const [uiPhase, setUiPhase] = useState(0);
  const [pngProgress, setPngProgress] = useState(0);
  const { webglAvailable, isActive } = useStage3DSlot('bouquet', stageRef, { priority: 2 });
  const reducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: stageRef.current,
        start: 'top 82%',
        end: 'bottom 42%',
        scrub: reducedMotion ? false : 0.6,
        onUpdate: (self) => {
          const p = reducedMotion ? 1 : self.progress;
          bloomRef.current = p;
          setPngProgress(p);
          const nextPhase = p < 0.32 ? 0 : p < 0.75 ? 1 : 2;
          setUiPhase((prev) => (prev !== nextPhase ? nextPhase : prev));
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section ref={sectionRef} className="bg-section-blush relative overflow-hidden px-4 py-12 sm:py-20 lg:py-28" aria-label={texts.bouquet.titre}>
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow={texts.bouquet.eyebrow} titre={texts.bouquet.titre} sousTitre={texts.bouquet.sousTitre} />

        <div
          ref={stageRef}
          className="card-luxe relative mx-auto aspect-[4/4.2] w-full max-w-[560px] overflow-hidden rounded-[28px] sm:aspect-square sm:rounded-[36px]"
          {...(webglAvailable && isActive ? { 'data-webgl-scene': 'bouquet' } : {})}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.85),rgba(252,233,238,0.45)_60%,transparent_80%)]" aria-hidden="true" />

          {webglAvailable && isActive ? (
            <ErrorBoundary fallback={<BouquetPoster progress={pngProgress} />}>
              <Suspense fallback={<BouquetPoster progress={pngProgress} />}>
                <BouquetCanvas bloomRef={bloomRef} reducedMotion={reducedMotion} />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <BouquetPoster progress={reducedMotion ? 1 : pngProgress} />
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-2">
            <span className="rounded-full border border-gold/30 bg-cream/90 px-4 py-1.5 text-xs font-medium text-berry shadow-card backdrop-blur">
              ✿ {texts.bouquet.phases[reducedMotion ? 2 : uiPhase]} ✿
            </span>
          </div>
        </div>

        <FadeContent scrub className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-ink sm:gap-12">
          <span className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-rose-deep" aria-hidden="true" />
            {texts.bouquet.legendeRoses}
          </span>
          <span className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-powder" aria-hidden="true" />
            {texts.bouquet.legendePivoines}
          </span>
        </FadeContent>

        <div className="mt-4 flex justify-center">
          <ShinyText text="Fais défiler pour faire éclore chaque fleur" color="#B98A94" shineColor="#8A3E59" speed={3} className="text-xs" />
        </div>
      </div>
    </section>
  );
}
