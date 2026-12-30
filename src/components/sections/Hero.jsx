import React, { useRef } from 'react';
import { personne, texts } from '../../data.js';
import { useStage3DSlot } from '../../context/Stage3DContext.jsx';
import { usePrefersReducedMotion } from '../../utils/motion.js';
import Aurora from '../../components/reactbits/Aurora.jsx';
import SplitText from '../../components/reactbits/SplitText.jsx';
import CountUp from '../../components/reactbits/CountUp.jsx';
import ShinyText from '../../components/reactbits/ShinyText.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';
import BlurText from '../../components/reactbits/BlurText.jsx';

function CssAuroraFallback() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="animate-float absolute -left-24 top-6 h-72 w-[26rem] rounded-full bg-powder/60 blur-3xl" />
      <div className="animate-float absolute -right-24 top-24 h-80 w-[26rem] rounded-full bg-gold-light/40 blur-3xl [animation-delay:1.6s]" />
      <div className="animate-float absolute bottom-8 left-1/4 h-64 w-96 rounded-full bg-rose/25 blur-3xl [animation-delay:3s]" />
    </div>
  );
}

export default function Hero() {
  const sectionRef = useRef(null);
  const { isActive, webglAvailable } = useStage3DSlot('hero-aurora', sectionRef, { priority: 1 });
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Joyeux anniversaire Farida"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-cream px-4 py-20 text-center"
    >
      {/* Fond Aurora : canvas WebGL seulement s'il possède le slot 3D, sinon dégradé CSS lumineux */}
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        aria-hidden="true"
        {...(webglAvailable && isActive && !reducedMotion ? { 'data-webgl-scene': 'hero-aurora' } : {})}
      >
        {webglAvailable && isActive && !reducedMotion ? (
          <Aurora
            colorStops={['#F5BDD0', '#FCE4D4', '#F2D88E', '#F2AFC6']}
            amplitude={1.05}
            blend={0.55}
            speed={0.42}
            height={0.55}
            scale={1.1}
            glow={0.7}
            brightness={0.95}
            layers={2}
            direction="top"
            mouseInteraction={false}
            lightMode
            className="h-full w-full"
          />
        ) : (
          <CssAuroraFallback />
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-cream to-transparent" aria-hidden="true" />

      <div className="relative z-10 flex max-w-4xl flex-col items-center">
        <FadeContent scrub duration={800}>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-cream/80 px-4 py-1.5 shadow-card backdrop-blur">
            <span className="text-gold" aria-hidden="true">✦</span>
            <ShinyText
              text={texts.hero.badgeHaut}
              color="#9C732C"
              shineColor="#E5C56E"
              speed={2.8}
              className="text-xs font-semibold uppercase tracking-[0.22em]"
            />
            <span className="text-gold" aria-hidden="true">✦</span>
          </div>
        </FadeContent>

        <h2 className="flex flex-col items-center">
          <SplitText
            text={texts.hero.titreLigne1}
            tag="span"
            splitType="words"
            trigger="view"
            threshold={0.2}
            rootMargin="0px"
            mask={false}
            delay={65}
            duration={1.2}
            className="font-script py-2 text-5xl text-ink sm:text-7xl md:text-8xl"
          />
          <span className="font-script bg-gradient-to-r from-rose-deep via-berry to-rose-deep bg-clip-text py-3 text-7xl text-transparent sm:text-9xl md:text-[10.5rem]">
            {texts.hero.titreNom}
          </span>
        </h2>

        <FadeContent scrub duration={900} delay={200}>
          <p className="mt-2 text-xs font-medium uppercase tracking-[0.28em] text-muted sm:text-sm">{texts.hero.sousTitre}</p>
        </FadeContent>

        {/* 20 ans en CountUp */}
        <FadeContent scrub duration={900} delay={320}>
          <div className="card-luxe mt-8 flex items-center gap-4 rounded-[28px] px-6 py-4 sm:px-9 sm:py-5">
            <CountUp
              from={0}
              to={personne.age}
              duration={2.6}
              delay={0.3}
              separator=""
              suffix={texts.hero.ageSuffixe}
              trigger="view"
              className="font-script text-gold-gradient text-6xl leading-none sm:text-7xl"
            />
            <div className="h-12 w-px bg-gold/30" aria-hidden="true" />
            <p className="max-w-[13ch] text-left font-serif text-base italic leading-snug text-berry sm:text-xl">
              {texts.hero.agePhrase}
            </p>
          </div>
        </FadeContent>

        <div className="mt-8 max-w-lg px-2 text-base leading-relaxed text-ink/80 sm:text-lg">
          <BlurText text={texts.hero.citation} animateBy="words" direction="top" delay={55} className="justify-center" />
        </div>

        <FadeContent scrub duration={800} delay={500} className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <a href="#histoire" className="btn-rose px-7 py-3 text-sm font-semibold">
            {texts.hero.indiceDefilement}
            <span aria-hidden="true">↓</span>
          </a>
          <a href="#gateau" className="btn-cream px-6 py-3 text-sm font-medium">
            Aller au gâteau 🎂
          </a>
        </FadeContent>
      </div>
    </section>
  );
}
