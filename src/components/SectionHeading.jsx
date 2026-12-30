import React from 'react';
import ShinyText from './reactbits/ShinyText.jsx';
import BlurText from './reactbits/BlurText.jsx';
import FadeContent from './reactbits/FadeContent.jsx';

export default function SectionHeading({ eyebrow, titre, sousTitre, align = 'center' }) {
  const alignClass = align === 'center' ? 'items-center text-center' : 'items-start text-left';

  return (
    <div className={`mb-7 flex flex-col gap-3 sm:mb-10 lg:mb-14 ${alignClass}`}>
      {eyebrow ? (
        <FadeContent scrub duration={700}>
          <div className="ornament-line">
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em]">
              <ShinyText
                text={eyebrow}
                color="#A37A2E"
                shineColor="#F1D48B"
                speed={2.6}
                trigger="loop"
                shineWidth={32}
              />
            </span>
          </div>
        </FadeContent>
      ) : null}

      <div role="heading" aria-level={2} className="py-1">
        <BlurText
          text={titre}
          animateBy="words"
          direction="top"
          delay={90}
          stepDuration={0.65}
          className={`font-script justify-center py-2 text-5xl leading-[1.2] sm:text-6xl md:text-7xl text-berry ${
            align === 'center' ? 'justify-center' : 'justify-start'
          }`}
        />
      </div>

      {sousTitre ? (
        <FadeContent scrub duration={850} delay={120} className="max-w-2xl">
          <p className="text-sm leading-relaxed text-muted sm:text-base">{sousTitre}</p>
        </FadeContent>
      ) : null}
    </div>
  );
}
