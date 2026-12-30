import React, { useState } from 'react';
import { texts } from '../../data.js';
import { useCelebration } from '../../context/CelebrationContext.jsx';
import SectionHeading from '../../components/SectionHeading.jsx';
import BlurText from '../../components/reactbits/BlurText.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';

export default function LetterSection() {
  const [open, setOpen] = useState(false);
  const { burstHearts } = useCelebration();
  const { lettre } = texts;

  const toggleLetter = (e) => {
    const next = !open;
    setOpen(next);
    if (next) {
      const x = e?.clientX ? e.clientX / window.innerWidth : 0.5;
      const y = e?.clientY ? e.clientY / window.innerHeight : 0.5;
      burstHearts({ x, y, count: 10, radius: 90 });
    }
  };

  return (
    <section id="lettre" className="bg-atelier relative overflow-hidden px-4 py-12 sm:py-20 lg:py-28" aria-label={lettre.titre}>
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow={lettre.eyebrow} titre={lettre.titre} sousTitre={lettre.sousTitre} />

        <FadeContent scrub className="flex flex-col items-center">
          <div className={`envelope-perspective w-full max-w-lg ${open ? 'envelope-open' : ''}`}>
            <button
              type="button"
              onClick={toggleLetter}
              aria-expanded={open}
              aria-controls="contenu-lettre"
              aria-label={open ? lettre.boutonFermer : lettre.boutonOuvrir}
              className="group relative block aspect-[1.5/1] w-full focus:outline-none"
            >
              {/* Ombre portée */}
              <span className="absolute -inset-x-4 -bottom-5 h-16 rounded-full bg-berry/20 blur-2xl transition-opacity group-hover:opacity-100" aria-hidden="true" />

              {/* Corps arrière de l'enveloppe */}
              <span className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#F3C6D4] to-[#E39AB2] shadow-luxe" aria-hidden="true" />

              {/* Lettre qui pointe hors de l'enveloppe à l'ouverture */}
              <span
                className="envelope-letter-peek absolute inset-x-6 top-3 bottom-6 z-[2] rounded-xl bg-[#FFFBF4] p-5 text-left shadow-card"
                aria-hidden="true"
              >
                <span className="block h-2 w-24 rounded bg-gold/40" />
                <span className="mt-3 block h-1.5 w-full rounded bg-rose/20" />
                <span className="mt-2 block h-1.5 w-5/6 rounded bg-rose/20" />
                <span className="mt-2 block h-1.5 w-4/6 rounded bg-rose/20" />
              </span>

              {/* Poche avant de l'enveloppe (deux rabats latéraux + bas) */}
              <span
                className="absolute inset-0 z-[3] rounded-2xl border border-gold/40 shadow-[inset_0_-2px_8px_rgba(190,83,117,0.12)]"
                style={{
                  background: 'linear-gradient(180deg, transparent 0%, rgba(250,222,231,0.96) 32%, #FBE9EE 100%)',
                  clipPath: 'polygon(0 28%, 50% 62%, 100% 28%, 100% 100%, 0 100%)',
                }}
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute inset-0 z-[4] rounded-2xl"
                style={{
                  background: 'linear-gradient(140deg, #F9DCE6 0%, #F4C9D7 100%)',
                  clipPath: 'polygon(0 28%, 48% 65%, 0 100%)',
                }}
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute inset-0 z-[4] rounded-2xl"
                style={{
                  background: 'linear-gradient(220deg, #FBE2EA 0%, #F5CCDA 100%)',
                  clipPath: 'polygon(100% 28%, 52% 65%, 100% 100%)',
                }}
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute inset-0 z-[5] rounded-2xl"
                style={{
                  background: 'linear-gradient(180deg, #FFF5F8 0%, #FCE7EE 100%)',
                  clipPath: 'polygon(0 100%, 50% 58%, 100% 100%)',
                }}
                aria-hidden="true"
              />

              {/* Rabat supérieur triangulaire (s'ouvre vers le haut) */}
              <span
                className="envelope-flap pointer-events-none absolute inset-0 z-[6]"
                style={{
                  background: 'linear-gradient(180deg, #FADCE6 0%, #F0B7CA 100%)',
                  filter: 'drop-shadow(0 6px 10px rgba(157,82,107,0.16))',
                }}
                aria-hidden="true"
              />

              {/* Sceau de cire doré/rose */}
              <span
                className={`wax-seal absolute left-1/2 top-[37%] z-[8] flex h-20 w-20 -translate-x-1/2 items-center justify-center rounded-full border-2 border-rose/40 transition-transform duration-500 sm:h-24 sm:w-24 ${
                  open ? 'scale-0 rotate-45 opacity-0' : 'scale-100 group-hover:scale-105'
                }`}
                aria-hidden="true"
              >
                <span className="font-script text-4xl text-cream sm:text-5xl">F</span>
              </span>
            </button>
          </div>

          <button type="button" onClick={toggleLetter} className="btn-rose mt-8 px-8 py-3.5 text-sm font-semibold" aria-expanded={open} aria-controls="contenu-lettre">
            {open ? lettre.boutonFermer : lettre.boutonOuvrir}
            <span aria-hidden="true">{open ? '↑' : '💌'}</span>
          </button>
        </FadeContent>

        {/* Message personnel dévoilé */}
        <div id="contenu-lettre" className={`letter-collapse mt-6 ${open ? 'letter-collapse-open' : ''}`} aria-hidden={!open}>
          <div className="overflow-hidden">
            <article className="card-luxe gold-frame relative mx-auto max-w-2xl rounded-[32px] p-7 sm:p-12">
              <div className="pointer-events-none absolute right-6 top-6 font-script text-3xl text-rose/50" aria-hidden="true">20 ans</div>

              {open ? (
                <>
                  <div className="font-script text-4xl text-berry sm:text-5xl">
                    <BlurText text={lettre.contenu[0]} animateBy="words" direction="top" delay={60} className="inline-flex" />
                  </div>

                  <div className="mt-6 space-y-5 font-serif text-lg leading-relaxed text-ink sm:text-xl">
                    {lettre.contenu.slice(1, -1).map((para, idx) => (
                      <BlurText
                        key={idx}
                        text={para}
                        animateBy="words"
                        direction="top"
                        delay={70}
                        className="leading-relaxed"
                      />
                    ))}
                  </div>

                  <div className="mt-10 text-right font-script text-3xl text-rose-deep sm:text-4xl">
                    <BlurText text={lettre.contenu[lettre.contenu.length - 1]} animateBy="words" direction="top" delay={80} />
                  </div>
                </>
              ) : null}

              <div className="mt-8 flex items-center justify-center gap-3 text-gold" aria-hidden="true">
                <span className="h-px w-12 bg-gold/40" />
                <span>♥</span>
                <span className="h-px w-12 bg-gold/40" />
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
