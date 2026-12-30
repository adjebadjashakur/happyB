import React, { Suspense, lazy, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { personne, texts } from './data.js';
import { Stage3DProvider } from './context/Stage3DContext.jsx';
import { MusicProvider, MusicButton } from './context/MusicContext.jsx';
import { CelebrationProvider, useCelebration } from './context/CelebrationContext.jsx';

import ClickSpark from './components/reactbits/ClickSpark.jsx';
import GiftIntro from './components/sections/GiftIntro.jsx';
import Hero from './components/sections/Hero.jsx';
import Countdown from './components/sections/Countdown.jsx';
import StoryChapters from './components/sections/StoryChapters.jsx';
import QualitiesSection from './components/sections/QualitiesSection.jsx';
import WishesSection from './components/sections/WishesSection.jsx';
import LetterSection from './components/sections/LetterSection.jsx';
import GiftSection from './components/sections/GiftSection.jsx';

// Chargement différé des sections lourdes (bouquet 3D, galerie WebGL, gâteau 3D)
const BouquetSection = lazy(() => import('./components/sections/BouquetSection.jsx'));
const GallerySection = lazy(() => import('./components/sections/GallerySection.jsx'));
const CakeSection = lazy(() => import('./components/sections/CakeSection.jsx'));

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = [
  { id: 'entree', label: '1 · Ouvrir le cadeau' },
  { id: 'hero', label: '2 · Joyeux anniversaire' },
  { id: 'compte-a-rebours', label: '3 · Compte à rebours' },
  { id: 'histoire', label: '4 · Ton histoire' },
  { id: 'bouquet', label: '5 · Le bouquet' },
  { id: 'qualites', label: '6 · 20 choses qu’on aime' },
  { id: 'galerie', label: '7 · Galerie & vidéos' },
  { id: 'voeux', label: '8 · Vœux des proches' },
  { id: 'lettre', label: '9 · La lettre' },
  { id: 'gateau', label: '10 · Les 20 bougies' },
  { id: 'cadeau', label: '11 · Offrir un cadeau' },
];

function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = null;
    const update = () => {
      raf = null;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (raf === null) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf !== null) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[68] h-[3px] bg-transparent" aria-hidden="true">
      <div
        className="h-full bg-gradient-to-r from-rose via-gold to-rose-deep transition-[width] duration-150 ease-out"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}

function SectionLoading({ children, tone = 'bg-section-blush' }) {
  return (
    <div className={`${tone} flex min-h-[16rem] items-center justify-center px-4 py-10 sm:min-h-[24rem]`} role="status">
      <p className="rounded-full border border-gold/30 bg-cream/85 px-5 py-2 text-sm font-medium text-berry shadow-card">
        {children}
      </p>
    </div>
  );
}

function FloatingNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="fixed left-3 top-3 z-50 sm:left-5 sm:top-5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="menu-parcours"
        aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu des 11 moments'}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/45 bg-cream/90 text-ink shadow-card backdrop-blur-md transition hover:scale-105"
      >
        {open ? '✕' : '☰'}
      </button>

      {open ? (
        <nav
          id="menu-parcours"
          aria-label="Sommaire de l'anniversaire"
          className="card-luxe mt-2 w-60 rounded-2xl p-2.5 backdrop-blur-xl"
        >
          <ul className="flex flex-col gap-0.5">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => {
                    setOpen(false);
                    if (!document.getElementById(item.id)) {
                      e.preventDefault();
                      const lazyWrap = document.querySelector(`[data-section-lazy="${item.id}"]`);
                      if (lazyWrap) lazyWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                  className="block rounded-xl px-3 py-2 text-xs font-medium text-ink transition hover:bg-blush hover:text-berry"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}

function Footer() {
  const { celebrateBig } = useCelebration();

  return (
    <footer className="bg-gradient-to-b from-cream to-blush/70 px-4 pb-28 pt-12 text-center sm:pb-20">
      <p className="ornament-line text-xs font-semibold uppercase tracking-[0.28em] text-gold-deep">
        {personne.dateAnniversaireLabel}
      </p>
      <p className="font-script mt-4 text-5xl text-berry sm:text-6xl">Joyeux 20 ans, Farida</p>
      <p className="mt-3 text-xs text-muted">{texts.coeurs.indice}</p>
      <button type="button" onClick={celebrateBig} className="btn-cream mt-6 px-6 py-2.5 text-xs font-semibold">
        ♥ Envoyer des cœurs & confettis
      </button>
      <p className="mt-8 text-[11px] text-muted">Fait avec amour pour {personne.nomComplet}</p>
    </footer>
  );
}

function PageContent() {
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refresh).catch(() => {});
    }
    window.addEventListener('load', refresh);
    const t = window.setTimeout(refresh, 1500);
    return () => {
      window.removeEventListener('load', refresh);
      window.clearTimeout(t);
    };
  }, []);

  return (
    <div className="relative w-full max-w-full overflow-x-clip bg-cream text-ink">
      <div className="grain-overlay" aria-hidden="true" />
      <ScrollProgressBar />
      <FloatingNav />
      <MusicButton />

      <ClickSpark
        sparkColor="#D9AE4E"
        sparkSize={11}
        sparkRadius={26}
        sparkCount={7}
        sparkWidth={1.7}
        duration={420}
        easing="ease-out"
      >
        <main>
          <GiftIntro />
          <Hero />
          <Countdown />
          <StoryChapters />
          <div id="bouquet">
            <Suspense fallback={<SectionLoading>Chargement du bouquet 3D…</SectionLoading>}>
              <BouquetSection />
            </Suspense>
          </div>
          <QualitiesSection />
          <div id="galerie">
            <Suspense fallback={<SectionLoading tone="bg-cream">Chargement des souvenirs…</SectionLoading>}>
              <GallerySection />
            </Suspense>
          </div>
          <WishesSection />
          <LetterSection />
          <div data-section-lazy="gateau">
            <Suspense fallback={<SectionLoading>Chargement du gâteau 3D…</SectionLoading>}>
              <CakeSection />
            </Suspense>
          </div>
          <GiftSection />
        </main>
        <Footer />
      </ClickSpark>
    </div>
  );
}

export default function App() {
  return (
    <Stage3DProvider>
      <MusicProvider>
        <CelebrationProvider>
          <PageContent />
        </CelebrationProvider>
      </MusicProvider>
    </Stage3DProvider>
  );
}
