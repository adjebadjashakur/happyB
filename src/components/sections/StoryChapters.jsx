import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

import { texts } from '../../data.js';
import { usePrefersReducedMotion } from '../../utils/motion.js';
import SectionHeading from '../../components/SectionHeading.jsx';
import { SafeImage } from '../../components/Media.jsx';
import ScrollReveal from '../../components/reactbits/ScrollReveal.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';
import SplitText from '../../components/reactbits/SplitText.jsx';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function StoryChapters() {
  const containerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const { histoire } = texts;

  useGSAP(
    () => {
      if (reducedMotion) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Profondeur : la photo glisse plus lentement que la carte texte (parallaxe douce)
        gsap.utils.toArray('.chapter-photo-inner').forEach((photo) => {
          gsap.fromTo(
            photo,
            { yPercent: -9, scale: 1.12 },
            {
              yPercent: 9,
              scale: 1.12,
              ease: 'none',
              scrollTrigger: {
                trigger: photo.closest('.chapter-block'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            },
          );
        });

        // Les cartes texte se posent en douceur au fil du défilement
        gsap.utils.toArray('.chapter-text-card').forEach((card) => {
          gsap.fromTo(
            card,
            { y: 56, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 1.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 86%',
                toggleActions: 'play none none reverse',
              },
            },
          );
        });

        // Petites fleurs détourées qui s'épanouissent et pivotent avec la profondeur
        gsap.utils.toArray('.chapter-ornament').forEach((flower, idx) => {
          gsap.fromTo(
            flower,
            { rotate: idx % 2 === 0 ? -22 : 22, scale: 0.6, opacity: 0.3 },
            {
              rotate: idx % 2 === 0 ? 14 : -14,
              scale: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: flower.closest('.chapter-block'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            },
          );
        });

        // Ligne dorée qui se dessine au défilement
        const line = containerRef.current?.querySelector('.timeline-line-fill');
        if (line) {
          gsap.fromTo(
            line,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              transformOrigin: 'top center',
              scrollTrigger: {
                trigger: containerRef.current.querySelector('.timeline-body'),
                start: 'top 65%',
                end: 'bottom 75%',
                scrub: 0.6,
              },
            },
          );
        }
      });
    },
    { scope: containerRef, dependencies: [reducedMotion] },
  );

  return (
    <section id="histoire" className="bg-atelier relative overflow-hidden px-4 py-12 sm:py-20 lg:py-28" aria-label={histoire.titre}>
      <div ref={containerRef} className="mx-auto max-w-6xl">
        <SectionHeading eyebrow={histoire.eyebrow} titre={histoire.titre} sousTitre={histoire.sousTitre} />

        <FadeContent scrub className="mb-12 flex justify-center">
          <span className="rounded-full border border-gold/30 bg-cream/80 px-4 py-1.5 text-[11px] font-medium text-gold-deep">
            ✦ {histoire.consigne}
          </span>
        </FadeContent>

        <div className="timeline-body relative">
          {/* Ligne de temps verticale */}
          <div className="pointer-events-none absolute bottom-0 left-5 top-0 w-px bg-gold/20 md:left-1/2 md:-translate-x-1/2" aria-hidden="true" />
          <div
            className="timeline-line-fill pointer-events-none absolute bottom-0 left-5 top-0 w-[2px] -translate-x-[0.5px] bg-gradient-to-b from-gold-light via-gold to-rose md:left-1/2 md:-translate-x-1/2"
            aria-hidden="true"
          />

          <div className="flex flex-col gap-12 sm:gap-20 lg:gap-28">
            {histoire.chapitres.map((chapitre, index) => {
              const reversed = index % 2 === 1;
              return (
                <article
                  key={chapitre.id}
                  className="chapter-block relative grid grid-cols-1 items-center gap-8 pl-12 md:grid-cols-2 md:gap-14 md:pl-0"
                >
                  {/* Médaillon sur la ligne de temps */}
                  <div
                    className="absolute left-5 top-8 z-10 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border-2 border-gold bg-cream font-serif text-sm font-semibold text-berry shadow-card md:left-1/2"
                    aria-hidden="true"
                  >
                    {chapitre.numero}
                  </div>

                  {/* Photo en arche, effet de profondeur */}
                  <div className={`relative mx-auto w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[380px] ${reversed ? 'md:order-2' : 'md:order-1'}`}>
                    <div className="rounded-t-[999px] rounded-b-[36px] border border-gold/45 bg-gradient-to-b from-gold-light/40 to-powder/30 p-2.5 shadow-luxe">
                      <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-[28px] bg-blush">
                        <SafeImage
                          src={chapitre.image}
                          alt={chapitre.imageAlt}
                          wrapperClassName="chapter-photo-inner h-full w-full"
                          className="chapter-photo-inner h-full w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 rounded-t-[999px] rounded-b-[28px] ring-1 ring-inset ring-white/40" aria-hidden="true" />
                      </div>
                    </div>

                    {/* Ornement floral détouré (PNG issu du modèle 3D) */}
                    <img
                      src={chapitre.cutout}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      className={`chapter-ornament pointer-events-none absolute -bottom-8 h-28 w-24 object-contain drop-shadow-md sm:h-32 sm:w-28 ${
                        reversed ? '-right-4 sm:-right-8' : '-left-4 sm:-left-8'
                      }`}
                    />
                  </div>

                  {/* Carte texte */}
                  <div className={`chapter-text-card ${reversed ? 'md:order-1' : 'md:order-2'}`}>
                    <div className="card-luxe relative overflow-hidden rounded-[32px] p-6 sm:p-9">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-deep">
                        {chapitre.labelNumero} · {chapitre.date}
                      </span>
                      <SplitText
                        text={chapitre.titre}
                        tag="h3"
                        splitType="words"
                        mask={false}
                        trigger="view"
                        threshold={0.3}
                        rootMargin="0px"
                        textAlign="left"
                        delay={80}
                        className="font-script mt-2 py-1 text-4xl text-berry sm:text-5xl"
                      />
                      <div className="my-4 h-px w-16 bg-gold/50" aria-hidden="true" />
                      <ScrollReveal
                        baseOpacity={0.2}
                        enableBlur={false}
                        containerClassName="!mx-0 !my-0 text-left"
                        textClassName="text-sm leading-relaxed text-ink/85 sm:text-base"
                      >
                        {chapitre.texte}
                      </ScrollReveal>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
