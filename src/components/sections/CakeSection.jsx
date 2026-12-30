import React, { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

import { medias, texts } from '../../data.js';
import { useCelebration } from '../../context/CelebrationContext.jsx';
import { useStage3DSlot } from '../../context/Stage3DContext.jsx';
import { usePrefersReducedMotion } from '../../utils/motion.js';
import { CAKE_CAMERA, CANDLES, CANDLES_OVERLAY, NUM_2_POINTS } from '../../utils/cakeCandles.js';
import ErrorBoundary from '../../components/ErrorBoundary.jsx';
import SectionHeading from '../../components/SectionHeading.jsx';
import StarBorder from '../../components/reactbits/StarBorder.jsx';
import SplitText from '../../components/reactbits/SplitText.jsx';
import BlurText from '../../components/reactbits/BlurText.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';

/* -------------------------------------------------------------------------- */
/*  Éléments 3D : corps de bougies identiques au modèle PNG, flammes, fumée    */
/* -------------------------------------------------------------------------- */

function CandleBody({ candle }) {
  const { x, z, baseY, kind, variant, height } = candle;
  const goldMat = <meshStandardMaterial color="#E5C179" metalness={0.82} roughness={0.26} />;
  const wickMat = <meshStandardMaterial color="#5A3B32" roughness={0.8} />;

  if (kind === 'slim') {
    return (
      <group position={[x, baseY, z]}>
        <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.034, 0.034, height, 16]} />
          <meshStandardMaterial color={variant === 0 ? '#FFF8EE' : '#EE8FA9'} roughness={0.38} />
        </mesh>
        {[height * 0.28, height * 0.62].map((y, i) => (
          <mesh key={i} position={[0, y, 0]}>
            <cylinderGeometry args={[0.0355, 0.0355, 0.022, 12]} />
            {goldMat}
          </mesh>
        ))}
        <mesh position={[0, height + 0.018, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.036, 6]} />
          {wickMat}
        </mesh>
      </group>
    );
  }

  if (kind === 'num2') {
    const segments = [];
    for (let i = 0; i < NUM_2_POINTS.length - 1; i += 1) {
      const [x0, y0] = NUM_2_POINTS[i];
      const [x1, y1] = NUM_2_POINTS[i + 1];
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy);
      const ang = Math.atan2(dx, dy);
      segments.push({ cx: x + (x0 + x1) / 2, cy: baseY + (y0 + y1) / 2, len, rotZ: -ang, endX: x + x1, endY: baseY + y1 });
    }
    return (
      <group>
        {segments.map((s, i) => (
          <React.Fragment key={i}>
            <mesh position={[s.cx, s.cy, z]} rotation={[0, 0, s.rotZ]} castShadow>
              <cylinderGeometry args={[0.042, 0.042, s.len, 12]} />
              {goldMat}
            </mesh>
            <mesh position={[s.endX, s.endY, z]}>
              <sphereGeometry args={[0.042, 10, 8]} />
              {goldMat}
            </mesh>
          </React.Fragment>
        ))}
        <mesh position={[x, baseY + 0.745, z]}>
          <cylinderGeometry args={[0.006, 0.006, 0.035, 6]} />
          {wickMat}
        </mesh>
      </group>
    );
  }

  // num0
  return (
    <group position={[x, baseY, z]}>
      <mesh position={[0, 0.36, 0]} scale={[0.88, 2.55, 1]} castShadow>
        <torusGeometry args={[0.1, 0.042, 14, 36]} />
        {goldMat}
      </mesh>
      <mesh position={[0, 0.735, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.035, 6]} />
        {wickMat}
      </mesh>
    </group>
  );
}

function Flame3D({ candle, onExtinguish, reducedMotion }) {
  const outerRef = useRef(null);
  const coreRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const seed = candle.index * 2.37;
    const f = 1 + Math.sin(t * 21 + seed) * 0.11 + Math.sin(t * 34 + seed * 1.7) * 0.06;
    if (outerRef.current) {
      outerRef.current.scale.set(0.055 * (2 - f * 0.95), 0.095 * f, 0.055);
      outerRef.current.position.x = candle.x + Math.sin(t * 17 + seed) * 0.004;
    }
    if (coreRef.current) {
      coreRef.current.scale.set(1, f, 1);
    }
  });

  const big = candle.kind !== 'slim';
  const r = big ? 1.18 : 1;

  return (
    <group position={[candle.x, candle.flameY, candle.z]}>
      {/* Halo lumineux doux */}
      <mesh ref={outerRef}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshBasicMaterial color="#FFC45E" transparent opacity={hovered ? 0.46 : 0.3} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {/* Flamme principale */}
      <mesh ref={coreRef} position={[0, 0.01, 0]} scale={[1, 1, 1]}>
        <sphereGeometry args={[0.026 * r, 12, 10]} />
        <meshStandardMaterial color="#FFB03A" emissive="#FF9A26" emissiveIntensity={2.8} roughness={0.3} />
      </mesh>
      {/* Cœur de la flamme très clair */}
      <mesh position={[0, -0.005, 0.008]}>
        <sphereGeometry args={[0.013 * r, 8, 8]} />
        <meshBasicMaterial color="#FFF9E2" />
      </mesh>

      {/* Zone de toucher généreuse (invisible mais raycastable) */}
      <mesh
        position={[0, 0.02, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onExtinguish(candle.index);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.115, 10, 8]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}

function SmokeCloud({ candleIndex }) {
  const groupRef = useRef(null);
  const startRef = useRef(null);
  const puffs = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        delay: i * 0.11,
        vx: (Math.sin(i * 7.3) * 0.5) * 0.18,
        vz: (Math.cos(i * 4.1) * 0.5) * 0.18,
      })),
    [],
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    if (startRef.current === null) startRef.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime - startRef.current;

    groupRef.current.children.forEach((mesh, i) => {
      const localT = t - puffs[i].delay;
      if (localT < 0 || localT > 1.7) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const p = localT / 1.7;
      mesh.position.set(puffs[i].vx * localT + Math.sin(localT * 4 + i) * 0.02, localT * 0.42, puffs[i].vz * localT);
      mesh.scale.setScalar(0.025 + p * 0.11);
      mesh.material.opacity = (1 - p) * 0.55;
    });
  });

  return (
    <group ref={groupRef} position={[CANDLES[candleIndex].x, CANDLES[candleIndex].wickTopY, CANDLES[candleIndex].z]}>
      {puffs.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#CFC4C8" transparent opacity={0.5} depthWrite={false} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function CakeSceneContent({ litMap, onExtinguish, smokeKeys, reducedMotion }) {
  const { scene } = useGLTF(medias.modeles.gateau.glb);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  const litCount = litMap.filter(Boolean).length;
  const lightRef = useRef(null);

  useFrame((_, delta) => {
    if (lightRef.current) {
      const target = litCount > 0 ? 0.5 + (litCount / 20) * 3.0 : 0;
      lightRef.current.intensity = THREE.MathUtils.damp(lightRef.current.intensity, target, 5, delta);
    }
  });

  return (
    <>
      <ambientLight intensity={0.82} color="#FFF2E8" />
      <hemisphereLight args={['#FFEAF0', '#E4C9AC', 0.85]} />
      <directionalLight position={[4, 8, 5]} intensity={2.1} color="#FFF3DE" castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 4, -4]} intensity={1.1} color="#F5B4CA" />
      <pointLight ref={lightRef} position={[0, 4.05, 0.25]} intensity={3.4} distance={7} decay={1.7} color="#FFC46B" />

      <primitive object={model} />
      {CANDLES.map((c) => (
        <CandleBody key={c.id} candle={c} />
      ))}
      {CANDLES.map((c) =>
        litMap[c.index] ? (
          <Flame3D key={`f-${c.id}`} candle={c} onExtinguish={onExtinguish} reducedMotion={reducedMotion} />
        ) : null,
      )}

      {Object.entries(smokeKeys).map(([idx, key]) => (key ? <SmokeCloud key={`s-${idx}-${key}`} candleIndex={Number(idx)} /> : null))}

      <ContactShadows position={[0, -0.365, 0]} opacity={0.34} scale={9} blur={2.6} far={4} color="#7C3A50" resolution={256} />
    </>
  );
}

function aimCakeCamera(camera, width, height) {
  camera.position.set(...CAKE_CAMERA.position);
  camera.up.set(0, 1, 0);
  camera.lookAt(...CAKE_CAMERA.target);
  if (camera.isPerspectiveCamera) {
    camera.fov = CAKE_CAMERA.fovDeg;
    camera.near = 0.1;
    camera.far = 60;
    if (width && height) camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld();
}

function CakeCameraRig() {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    aimCakeCamera(camera, size.width, size.height);
  }, [camera, size.width, size.height]);

  return null;
}

function CakeCanvas(props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      shadows
      camera={{ position: CAKE_CAMERA.position, fov: CAKE_CAMERA.fovDeg, near: 0.1, far: 60 }}
      onCreated={({ camera, size }) => aimCakeCamera(camera, size.width, size.height)}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent' }}
    >
      <CakeCameraRig />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#2C1B23']} />
        <Lightformer form="rect" intensity={3.0} color="#FFF7EC" position={[0, 6, 5]} scale={[9, 5, 1]} target={[0, 2, 0]} />
        <Lightformer form="rect" intensity={2.0} color="#FFD4E2" position={[-6, 3, 3]} scale={[5, 6, 1]} target={[0, 2, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#FBE0A6" position={[6, 4, -1]} scale={[5, 6, 1]} target={[0, 2, 0]} />
      </Environment>
      <Suspense fallback={null}>
        <CakeSceneContent {...props} />
      </Suspense>
    </Canvas>
  );
}

/* -------------------------------------------------------------------------- */
/*  Overlay interactif sur PNG détouré (secours ou quand un autre canvas actif) */
/* -------------------------------------------------------------------------- */

function CakeOverlayPoster({ litMap, onExtinguish, htmlSmoke, relitTick }) {
  return (
    <div className="relative h-full w-full select-none">
      <img
        src={medias.modeles.gateau.png}
        alt="Gâteau à trois étages orné de roses et de 20 bougies"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        draggable={false}
      />
      {/* Lueur chaude collective quand des bougies brillent */}
      {litMap.some(Boolean) ? (
        <div className="pointer-events-none absolute left-1/2 top-[12%] h-[20%] w-[48%] -translate-x-1/2 rounded-full bg-amber-300/25 blur-3xl" aria-hidden="true" />
      ) : null}

      {CANDLES_OVERLAY.map((c) => {
        const lit = litMap[c.index];
        const smokeId = htmlSmoke[c.index];
        const isBig = c.kind !== 'slim';
        return (
          <div
            key={`${c.id}-${relitTick}`}
            className="pointer-events-none absolute"
            style={{
              left: `${c.xPct}%`,
              top: `${c.yPct}%`,
              width: 0,
              height: 0,
            }}
          >
            {smokeId ? <span className="smoke-puff" aria-hidden="true" /> : null}

            {lit ? (
              <button
                type="button"
                onClick={() => onExtinguish(c.index)}
                aria-label={`Éteindre la bougie ${c.number}`}
                title={`Éteindre la bougie ${c.number}`}
                className="group pointer-events-auto absolute cursor-pointer rounded-full bg-transparent focus:outline-none"
                style={{
                  width: '24px',
                  height: isBig ? '40px' : '34px',
                  bottom: '-4px',
                  left: '0',
                  transform: 'translateX(-50%)',
                }}
              >
                <span className={`flame-css ${isBig ? 'flame-css--big' : ''}`} />
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section principale                                                         */
/* -------------------------------------------------------------------------- */

export default function CakeSection() {
  const stageRef = useRef(null);
  const { webglAvailable, isActive } = useStage3DSlot('cake', stageRef, { priority: 3 });
  const { celebrateBig, burstHearts, burstConfetti } = useCelebration();
  const reducedMotion = usePrefersReducedMotion();

  const [litMap, setLitMap] = useState(() => CANDLES.map(() => true));
  const [smokeKeys, setSmokeKeys] = useState({}); // pour Three.js
  const [htmlSmoke, setHtmlSmoke] = useState({}); // pour overlay HTML
  const [relitTick, setRelitTick] = useState(0);

  const litMapRef = useRef(litMap);
  litMapRef.current = litMap;
  const timersRef = useRef([]);
  const celebratedRef = useRef(false);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const triggerSmoke = useCallback((index) => {
    const stamp = Date.now() + index;
    setSmokeKeys((prev) => ({ ...prev, [index]: stamp }));
    setHtmlSmoke((prev) => ({ ...prev, [index]: stamp }));

    const t1 = window.setTimeout(() => {
      setSmokeKeys((prev) => ({ ...prev, [index]: 0 }));
      setHtmlSmoke((prev) => ({ ...prev, [index]: 0 }));
    }, 1900);
    timersRef.current.push(t1);
  }, []);

  const extinguishOne = useCallback(
    (index) => {
      if (!litMapRef.current[index]) return;
      const next = [...litMapRef.current];
      next[index] = false;
      litMapRef.current = next;
      setLitMap(next);
      triggerSmoke(index);
    },
    [triggerSmoke],
  );

  // Finale « Fais un vœu » quand les 20 bougies sont éteintes
  useEffect(() => {
    const count = litMap.filter(Boolean).length;
    if (count === 0 && !celebratedRef.current) {
      celebratedRef.current = true;
      celebrateBig();
      // Une seconde salve de cœurs et confettis juste au-dessus du gâteau
      const t = window.setTimeout(() => {
        const el = stageRef.current;
        if (el) {
          const r = el.getBoundingClientRect();
          const x = Math.min(0.9, Math.max(0.1, (r.left + r.width / 2) / window.innerWidth));
          const y = Math.min(0.9, Math.max(0.1, (r.top + r.height * 0.35) / window.innerHeight));
          burstHearts({ x, y, count: 20, radius: 140 });
          burstConfetti({ x, y, count: 70, power: 1.05 });
        }
      }, 420);
      timersRef.current.push(t);
    } else if (count > 0) {
      celebratedRef.current = false;
    }
  }, [litMap, celebrateBig, burstHearts, burstConfetti]);

  const blowAll = () => {
    clearAllTimers();
    const current = litMapRef.current;
    // Éteint par vague du devant vers l'arrière, comme un vrai souffle sur le gâteau
    const order = CANDLES.filter((c) => current[c.index]).sort((a, b) => b.z - a.z);
    order.forEach((c, i) => {
      const t = window.setTimeout(() => extinguishOne(c.index), i * 55);
      timersRef.current.push(t);
    });
  };

  const relightAll = () => {
    clearAllTimers();
    const fresh = CANDLES.map(() => true);
    litMapRef.current = fresh;
    setLitMap(fresh);
    setSmokeKeys({});
    setHtmlSmoke({});
    setRelitTick((n) => n + 1);
  };

  const litCount = litMap.filter(Boolean).length;
  const allOut = litCount === 0;
  const { gateau } = texts;

  const glowStrength = litCount / 20;

  return (
    <section
      id="gateau"
      className="bg-section-blush relative scroll-mt-2 overflow-hidden px-3 pt-12 pb-16 sm:px-6 sm:pt-20 sm:pb-24"
      aria-label={gateau.titre}
    >
      <div className="pointer-events-none absolute inset-x-0 top-10 flex justify-center" aria-hidden="true">
        <div className="h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(237,211,149,0.42)_0%,rgba(245,204,216,0.18)_42%,transparent_72%)] blur-2xl" />
      </div>

      <div className="mx-auto max-w-5xl">
        <div className="[&>div]:mb-6 sm:[&>div]:mb-10">
          <SectionHeading eyebrow={gateau.eyebrow} titre={gateau.titre} sousTitre={gateau.sousTitre} />
        </div>

        <div className="mx-auto max-w-[700px]">
          <FadeContent scrub className="relative">
            {/* Halo chaleureux derrière le gâteau */}
            <div
              className="pointer-events-none absolute left-1/2 top-[44%] -z-0 h-[78%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-700"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 40%, rgba(255,225,150,0.72) 0%, rgba(243,184,205,0.32) 35%, rgba(255,249,243,0.0) 72%)',
                opacity: 0.35 + glowStrength * 0.65,
              }}
              aria-hidden="true"
            />

            <div className="card-luxe gold-frame relative overflow-visible rounded-[32px] p-2.5 shadow-luxe sm:rounded-[38px] sm:p-5">
              {/* Petites étincelles décoratives */}
              <span className="pointer-events-none absolute -left-2 top-10 text-xl text-gold/60 sm:left-2 sm:text-2xl" aria-hidden="true">✦</span>
              <span className="pointer-events-none absolute -right-1 top-16 text-sm text-rose/50 sm:right-3 sm:text-lg" aria-hidden="true">✦</span>
              <span className="pointer-events-none absolute bottom-16 -left-1 text-sm text-rose/40 sm:left-4" aria-hidden="true">♥</span>
              <span className="pointer-events-none absolute -right-1 bottom-20 text-lg text-gold/55 sm:right-4" aria-hidden="true">✦</span>

              <div className="mb-2.5 flex items-center justify-between gap-2 px-1.5 sm:mb-3 sm:gap-3 sm:px-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blush text-sm shadow-inner sm:h-9 sm:w-9 sm:text-base" aria-hidden="true">🎂</span>
                  <div className="leading-tight">
                    <p className="font-script text-2xl text-berry sm:text-3xl">Pour Farida</p>
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-gold-deep sm:text-[10px] sm:tracking-[0.18em]">20 ans de lumière</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-cream/90 px-2.5 py-1 text-[11px] font-semibold text-berry shadow-card backdrop-blur sm:px-3 sm:py-1.5 sm:text-xs">
                  <span aria-hidden="true">🕯</span>
                  <span>{litCount}</span>
                  <span className="text-muted">/ 20</span>
                </span>
              </div>

              {/* Scène gâteau agrandie au format portrait 4:5 (même ratio que CAKE_CAMERA et gateau.png) */}
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[440px] sm:max-w-[490px]" data-cake-frame>
                <div
                  ref={stageRef}
                  data-cake-stage
                  className="relative h-full w-full overflow-hidden rounded-[26px] border border-gold/30 bg-[radial-gradient(ellipse_at_50%_22%,rgba(255,244,214,0.95)_0%,rgba(255,239,233,0.82)_34%,rgba(246,221,228,0.72)_68%,rgba(245,231,220,0.95)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_18px_44px_-20px_rgba(157,82,107,0.35)] sm:rounded-[30px]"
                  {...(webglAvailable && isActive ? { 'data-webgl-scene': 'cake' } : {})}
                >
                  {/* Vignette douce pour faire ressortir le gâteau */}
                  <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_50%_45%,transparent_45%,rgba(120,58,79,0.08)_100%)]" aria-hidden="true" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-[#eecfbe]/35 to-transparent" aria-hidden="true" />

                  {webglAvailable && isActive ? (
                    <ErrorBoundary
                      fallback={
                        <CakeOverlayPoster
                          litMap={litMap}
                          onExtinguish={extinguishOne}
                          htmlSmoke={htmlSmoke}
                          relitTick={relitTick}
                        />
                      }
                    >
                      <Suspense
                        fallback={
                          <CakeOverlayPoster
                            litMap={litMap}
                            onExtinguish={extinguishOne}
                            htmlSmoke={htmlSmoke}
                            relitTick={relitTick}
                          />
                        }
                      >
                        <CakeCanvas
                          litMap={litMap}
                          onExtinguish={extinguishOne}
                          smokeKeys={smokeKeys}
                          reducedMotion={reducedMotion}
                        />
                      </Suspense>
                    </ErrorBoundary>
                  ) : (
                    <CakeOverlayPoster
                      litMap={litMap}
                      onExtinguish={extinguishOne}
                      htmlSmoke={htmlSmoke}
                      relitTick={relitTick}
                    />
                  )}
                </div>

              </div>

              <div className="mt-2 flex justify-center">
                <span data-cake-status className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-gold/40 bg-cream/92 px-3 py-1 text-center text-[10.5px] font-semibold text-berry shadow-card backdrop-blur sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs">
                  <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: allOut ? '#C9A24B' : '#F0A45C', boxShadow: allOut ? 'none' : '0 0 8px rgba(255,180,90,0.9)' }} aria-hidden="true" />
                  {gateau.restant(litCount)}
                </span>
              </div>

              {/* Progression douce (20 segments) + action principale regroupées sous le gâteau */}
              <div className="mx-auto mt-3 flex max-w-[420px] flex-col items-center gap-2 px-1.5 sm:mt-4 sm:gap-2.5 sm:px-2">
                <div className="flex w-full items-center justify-between gap-1" aria-hidden="true">
                  {litMap.map((lit, i) => (
                    <span
                      key={i}
                      className="h-1.5 flex-1 rounded-full transition-all duration-500"
                      style={{
                        background: lit
                          ? 'linear-gradient(90deg, #F0B86A, #DE84A0)'
                          : 'rgba(201,162,75,0.18)',
                        transform: lit ? 'scaleY(1)' : 'scaleY(0.75)',
                        opacity: lit ? 1 : 0.7,
                      }}
                    />
                  ))}
                </div>
                <p className="text-center text-[11px] leading-snug text-muted sm:text-xs sm:leading-relaxed">
                  {allOut
                    ? 'Ton vœu est prêt… ferme les yeux et laisse la magie faire le reste.'
                    : litCount === 20
                      ? 'Touche une flamme pour l’éteindre, ou souffle tout d’un coup.'
                      : gateau.restant(litCount) + ' — continue à souffler doucement…'}
                </p>

                {!allOut ? (
                  <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 sm:mt-2">
                    <StarBorder
                      as="button"
                      onClick={blowAll}
                      theme="light"
                      backgroundColor="#BE5375"
                      textColor="#FFF9F3"
                      borderColor="rgba(255,255,255,0.35)"
                      color="#FFE3A3"
                      radius={999}
                      duration={4}
                      stars={2}
                      className="px-6 py-3 text-xs font-semibold shadow-luxe sm:px-8 sm:py-3.5 sm:text-sm"
                    >
                      💨 {gateau.boutonSouffler}
                    </StarBorder>
                  </div>
                ) : (
                  <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2.5">
                    <button type="button" onClick={relightAll} className="btn-cream px-5 py-2.5 text-xs font-semibold sm:text-sm">
                      ↺ {gateau.boutonRejouer}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </FadeContent>
        </div>

        {/* Message final « Fais un vœu » */}
        <div className="mt-6 flex flex-col items-center text-center">
          <div
            className={`letter-collapse w-full ${allOut ? 'letter-collapse-open' : ''}`}
            aria-live="polite"
            aria-hidden={!allOut}
          >
            <div className="overflow-hidden">
              <FadeContent scrub className="card-luxe gold-frame mx-auto max-w-xl rounded-[32px] px-6 py-8 sm:px-12 sm:py-10">
                <p className="font-script text-gold-gradient py-2 text-6xl leading-tight sm:text-8xl">{gateau.souhait}</p>
                <div className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  <BlurText text={gateau.sousSouhait} animateBy="words" direction="top" delay={45} className="justify-center" />
                </div>
                {allOut ? (
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <button type="button" onClick={relightAll} className="btn-cream px-6 py-3 text-xs font-semibold sm:text-sm">
                      ↺ {gateau.boutonRejouer}
                    </button>
                    <button type="button" onClick={celebrateBig} className="btn-rose px-6 py-3 text-xs font-semibold sm:text-sm">
                      Encore des confettis 🎉
                    </button>
                  </div>
                ) : null}
              </FadeContent>
            </div>
          </div>

          {!allOut ? (
            <p className="sr-only">
              {gateau.souhait} — {gateau.sousSouhait}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
