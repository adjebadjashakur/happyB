import React, { useEffect, useRef, useState } from 'react';
import { personne, texts } from '../../data.js';
import { useCelebration } from '../../context/CelebrationContext.jsx';
import SectionHeading from '../../components/SectionHeading.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';
import ShinyText from '../../components/reactbits/ShinyText.jsx';

const targetTime = new Date(personne.dateCibleISO).getTime();

function computeRemaining() {
  const diff = Math.max(0, targetTime - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { diff, days, hours, minutes, seconds };
}

export default function Countdown() {
  const [remaining, setRemaining] = useState(computeRemaining);
  const { celebrateBig } = useCelebration();
  const firedRef = useRef(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const tick = () => {
      const next = computeRemaining();
      setRemaining(next);
      if (next.diff <= 0 && !firedRef.current) {
        firedRef.current = true;
        const el = sectionRef.current;
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) celebrateBig();
        }
      }
    };
    const id = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(id);
  }, [celebrateBig]);

  // Petit rappel de confettis toutes les 35 s une fois le jour J arrivé et la section visible
  useEffect(() => {
    if (remaining.diff > 0) return undefined;
    const id = window.setInterval(() => {
      const el = sectionRef.current;
      if (!el || document.visibilityState !== 'visible') return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.8 && r.bottom > window.innerHeight * 0.2) {
        celebrateBig();
      }
    }, 35000);
    return () => window.clearInterval(id);
  }, [remaining.diff, celebrateBig]);

  const arrived = remaining.diff <= 0;
  const u = texts.countdown.unites;

  const items = [
    { value: remaining.days, label: u.jours },
    { value: remaining.hours, label: u.heures },
    { value: remaining.minutes, label: u.minutes },
    { value: remaining.seconds, label: u.secondes },
  ];

  return (
    <section
      id="compte-a-rebours"
      ref={sectionRef}
      className="bg-section-blush relative overflow-hidden px-4 py-12 sm:py-20 lg:py-28"
      aria-label={texts.countdown.titre}
    >
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          eyebrow={personne.dateAnniversaireLabel}
          titre={arrived ? texts.countdown.labelApres : texts.countdown.labelAvant}
          sousTitre={arrived ? texts.countdown.sousLabelApres : texts.countdown.sousLabelAvant}
        />

        {arrived ? (
          <FadeContent scrub className="flex flex-col items-center gap-6 text-center">
            <div className="card-luxe gold-frame rounded-[36px] px-6 py-10 sm:px-16 sm:py-14">
              <p className="font-script py-2 text-6xl text-berry sm:text-8xl">{texts.countdown.labelApres}</p>
              <p className="mt-3 font-serif text-xl text-muted sm:text-2xl">
                {personne.nomComplet} · {personne.age} ans
              </p>
              <button type="button" onClick={celebrateBig} className="btn-rose mt-8 px-7 py-3 text-sm font-semibold">
                Lancer des confettis 🎉
              </button>
            </div>
          </FadeContent>
        ) : (
          <FadeContent scrub className="grid grid-cols-4 gap-2.5 sm:gap-5">
            {items.map((item) => (
              <div
                key={item.label}
                className="card-luxe gold-frame flex flex-col items-center justify-center rounded-2xl px-1 py-5 sm:rounded-[28px] sm:py-8"
              >
                <span className="font-serif text-3xl font-semibold tabular-nums text-berry sm:text-6xl">
                  {String(item.value).padStart(2, '0')}
                </span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted sm:mt-2 sm:text-xs">
                  {item.label}
                </span>
              </div>
            ))}
          </FadeContent>
        )}

        <div className="mt-7 flex justify-center">
          <ShinyText
            text={`✦ ${texts.countdown.fuseau} ✦`}
            color="#9A7429"
            shineColor="#E8CA76"
            speed={3.2}
            className="text-xs font-medium tracking-wider"
          />
        </div>
      </div>
    </section>
  );
}
