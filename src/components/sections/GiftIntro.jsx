import React, { Suspense, lazy, useRef, useState } from 'react';

import { medias, texts } from '../../data.js';
import { useMusic } from '../../context/MusicContext.jsx';
import { useCelebration } from '../../context/CelebrationContext.jsx';
import { useStage3DSlot } from '../../context/Stage3DContext.jsx';
import { usePrefersReducedMotion } from '../../utils/motion.js';
import ErrorBoundary from '../../components/ErrorBoundary.jsx';
import SplitText from '../../components/reactbits/SplitText.jsx';
import ShinyText from '../../components/reactbits/ShinyText.jsx';
import StarBorder from '../../components/reactbits/StarBorder.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';

// Three.js chargé à la demande : l'écran d'entrée et l'autoplay ne l'attendent jamais.
const GiftBoxCanvas = lazy(() => import('../../components/three/GiftBoxCanvas.jsx'));

function GiftPoster({ opened }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {opened ? (
        <div
          className="absolute left-1/2 top-[22%] h-48 w-48 -translate-x-1/2 rounded-full bg-gold-light/50 blur-3xl"
          aria-hidden="true"
        />
      ) : null}
      <img
        src={medias.modeles.boite.png}
        alt={texts.entree.fallbackAlt}
        loading="eager"
        decoding="async"
        className={`relative z-[1] h-full w-full object-contain transition-transform duration-700 ${
          opened ? 'scale-[1.04] -translate-y-2' : 'animate-float'
        }`}
      />
      {opened ? (
        <div className="pointer-events-none absolute inset-0 flex items-start justify-center pt-14 text-3xl" aria-hidden="true">
          <span className="animate-bounce">💖</span>
        </div>
      ) : null}
    </div>
  );
}

export default function GiftIntro() {
  const sectionRef = useRef(null);
  const buttonWrapRef = useRef(null);
  const [opened, setOpened] = useState(false);
  const { webglAvailable, isActive } = useStage3DSlot('giftbox', sectionRef, { priority: 3 });
  const { startMusicFromGesture, status } = useMusic();
  const { burstConfetti, burstHearts } = useCelebration();
  const reducedMotion = usePrefersReducedMotion();

  const handleOpen = () => {
    // Déclenchement synchrone dans le clic : indispensable pour débloquer l'audio sur mobile
    startMusicFromGesture();
    if (!opened) {
      setOpened(true);
      burstHearts({ x: 0.5, y: 0.55, count: 14, radius: 120 });
      burstConfetti({ x: 0.5, y: 0.55, count: 55, power: 0.85 });
    }
    window.setTimeout(() => {
      document.getElementById('hero')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }, opened ? 120 : 950);
  };

  return (
    <section
      id="entree"
      ref={sectionRef}
      aria-label="Entrée — Cadeau d'anniversaire"
      className="bg-atelier relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-4 py-12 sm:py-16"
    >
      {/* Halos lumineux chauds */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-powder/50 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 bottom-16 h-80 w-80 rounded-full bg-gold-light/35 blur-3xl" aria-hidden="true" />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
        <FadeContent scrub duration={900}>
          <p className="ornament-line mb-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-deep">
            <ShinyText text={texts.entree.eyebrow} color="#A37A2E" shineColor="#EED089" speed={3} />
          </p>
        </FadeContent>

        <h1 className="flex flex-col items-center leading-none">
          <SplitText
            text={texts.entree.titreAvant}
            tag="span"
            splitType="words"
            trigger="load"
            mask={false}
            delay={70}
            duration={1.1}
            className="font-script py-2 text-4xl text-ink sm:text-5xl"
          />
          <SplitText
            text={texts.entree.titreNom}
            tag="span"
            splitType="words"
            trigger="load"
            mask={false}
            delay={320}
            duration={1.4}
            className="font-script py-3 text-7xl text-berry sm:text-8xl"
          />
        </h1>

        <FadeContent scrub duration={900} delay={200}>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted sm:text-base">{texts.entree.sousTitre}</p>
        </FadeContent>

        {/* Scène 3D de la boîte cadeau (ou PNG détouré en secours) */}
        <div
          className="relative my-2 aspect-square w-full max-w-[330px] sm:max-w-[390px]"
          {...(webglAvailable && isActive ? { 'data-webgl-scene': 'giftbox' } : {})}
        >
          {webglAvailable && isActive ? (
            <ErrorBoundary fallback={<GiftPoster opened={opened} />}>
              <Suspense fallback={<GiftPoster opened={opened} />}>
                <GiftBoxCanvas opened={opened} reducedMotion={reducedMotion} />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <GiftPoster opened={opened} />
          )}
        </div>

        <div ref={buttonWrapRef} className="mt-1 flex flex-col items-center gap-4">
          <StarBorder
            as="button"
            onClick={handleOpen}
            theme="light"
            backgroundColor="#BE5375"
            textColor="#FFF9F3"
            borderColor="rgba(255,255,255,0.35)"
            color="#FFE3A3"
            trailColor="#F7C6D5"
            duration={4.5}
            radius={999}
            thickness={1.4}
            stars={3}
            glow={0.65}
            sparkle
            className="px-10 py-4 text-lg font-semibold tracking-wide shadow-luxe"
          >
            <span>{opened ? texts.entree.boutonOuvert : texts.entree.bouton}</span>
            <span aria-hidden="true" className="ml-1 text-gold-light">✦</span>
          </StarBorder>

          <p className="text-xs text-muted">
            {status === 'playing' ? '♪ ' : ''}
            {texts.entree.noteMusique}
          </p>
        </div>
      </div>
    </section>
  );
}
