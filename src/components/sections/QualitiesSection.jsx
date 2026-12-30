import React from 'react';
import { texts } from '../../data.js';
import SectionHeading from '../../components/SectionHeading.jsx';
import FlipCard from '../../components/reactbits/FlipCard.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';

const FRONT_COLORS = ['#FFF9F3', '#FDEDF2', '#FFF3E2', '#F9E4EC'];

export default function QualitiesSection() {
  const { qualites } = texts;

  return (
    <section id="qualites" className="bg-atelier relative overflow-hidden px-4 py-12 sm:py-20 lg:py-28" aria-label={qualites.titre}>
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow={qualites.eyebrow} titre={qualites.titre} sousTitre={qualites.sousTitre} />

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
          {qualites.cartes.map((carte, index) => {
            const frontBg = FRONT_COLORS[index % FRONT_COLORS.length];
            return (
              <FadeContent scrub key={carte.numero} delay={(index % 5) * 60} duration={700} className="flex justify-center">
                <FlipCard
                  width={230}
                  height={236}
                  radius={22}
                  background={frontBg}
                  color="#432833"
                  shadowColor="#BE5375"
                  shadowOpacity={0.16}
                  glare
                  glareOpacity={0.2}
                  tilt
                  tiltMax={10}
                  draggable={false}
                  flipOnClick
                  ariaLabel={`Qualité ${carte.numero} : ${carte.qualite || carte.texte}. Toucher pour retourner la carte`}
                  className="!h-[208px] !w-full sm:!h-[232px]"
                  front={
                    <div className="relative flex h-full w-full flex-col items-center justify-between p-3.5 text-center sm:p-5">
                      <div className="flex w-full items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                        <span>✦</span>
                        <span>{carte.etiquette}</span>
                        <span>✦</span>
                      </div>

                      <div className="flex flex-col items-center">
                        <span className="font-serif text-3xl font-semibold leading-none text-gold sm:text-4xl">{carte.numero}</span>
                        <p className="font-script mt-1.5 text-[25px] leading-[1.05] text-berry sm:text-[30px]">{carte.qualite}</p>
                      </div>

                      <div>
                        <span className="text-[10px] font-medium text-muted sm:text-[11px]">Toucher pour révéler</span>
                      </div>
                    </div>
                  }
                  back={
                    <div className="flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-rose-deep via-berry to-berry p-3.5 text-center text-cream sm:p-5">
                      <div className="flex w-full items-center justify-between text-[10px] font-semibold tracking-wider text-gold-light">
                        <span>N° {carte.etiquette}</span>
                        <span aria-hidden="true">✦</span>
                      </div>

                      <div className="my-auto flex flex-col items-center gap-1.5 px-0.5">
                        <p className="font-script text-xl leading-tight text-gold-light sm:text-2xl">{carte.qualite}</p>
                        <p data-quality-text className="font-serif text-[13.5px] italic leading-[1.28] text-cream sm:text-base sm:leading-snug">
                          {carte.texte}
                        </p>
                      </div>

                      <span className="text-sm leading-none text-gold-light" aria-hidden="true">♥</span>
                    </div>
                  }
                />
              </FadeContent>
            );
          })}
        </div>
      </div>
    </section>
  );
}
