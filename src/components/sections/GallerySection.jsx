import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { medias, texts } from '../../data.js';
import { useStage3DSlot } from '../../context/Stage3DContext.jsx';
import { useInView, usePrefersReducedMotion } from '../../utils/motion.js';
import ErrorBoundary from '../../components/ErrorBoundary.jsx';
import SectionHeading from '../../components/SectionHeading.jsx';
import { SafeImage, SmartVideo } from '../../components/Media.jsx';
import CircularGallery from '../../components/reactbits/CircularGallery.jsx';
import Masonry from '../../components/reactbits/Masonry.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';

function SimpleLightbox({ items, index, onClose, onNavigate }) {
  useEffect(() => {
    if (index === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate(1);
      if (e.key === 'ArrowLeft') onNavigate(-1);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [index, onClose, onNavigate]);

  if (index === null) return null;
  const item = items[index];

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={item.text}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Fermer l'aperçu"
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-cream text-xl text-ink shadow-luxe"
      >
        ✕
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate(-1);
        }}
        aria-label="Photo précédente"
        className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-xl text-ink shadow-luxe"
      >
        ‹
      </button>

      <figure
        className="flex max-h-[90vh] max-w-[90vw] flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={item.image}
          alt={item.text}
          className="max-h-[78vh] w-auto max-w-full rounded-2xl object-contain shadow-luxe"
        />
        <figcaption className="mt-4 text-center text-cream">
          <p className="font-script text-3xl text-gold-light">{item.text}</p>
          {item.description ? <p className="text-sm text-cream/80">{item.description}</p> : null}
        </figcaption>
      </figure>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate(1);
        }}
        aria-label="Photo suivante"
        className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-xl text-ink shadow-luxe"
      >
        ›
      </button>
    </div>,
    document.body,
  );
}

function StaticCarouselFallback({ items, onOpen }) {
  return (
    <div className="mx-auto w-full max-w-full overflow-x-auto pb-4 [scrollbar-width:thin]">
      <div className="flex snap-x snap-mandatory gap-4 px-2">
        {items.map((item, i) => (
          <button
            key={`${item.image}-${i}`}
            type="button"
            onClick={() => onOpen(i)}
            className="card-luxe group w-[230px] shrink-0 snap-center overflow-hidden rounded-[24px] text-left sm:w-[270px]"
          >
            <div className="aspect-[3/4] w-full overflow-hidden bg-blush">
              <SafeImage
                src={item.image}
                alt={item.text}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <p className="font-script text-2xl text-berry">{item.text}</p>
              <p className="text-xs text-muted">{item.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function GallerySection() {
  const circularBoxRef = useRef(null);
  const { webglAvailable, isActive } = useStage3DSlot('gallery-circular', circularBoxRef, { priority: 1 });
  const [masonryRef, masonryNear] = useInView({ threshold: 0, rootMargin: '500px 0px', once: true });
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const reducedMotion = usePrefersReducedMotion();

  const masonryItems = medias.masonryPhotos.map((p) => ({
    ...p,
    alt: p.alt || p.title || 'Souvenir de Farida',
  }));

  const handleCloseLightbox = useCallback(() => setLightboxIndex(null), []);

  const handleNavigate = useCallback((dir) => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + dir + medias.photos.length) % medias.photos.length,
    );
  }, []);

  return (
    <section className="bg-cream relative overflow-hidden py-12 sm:py-20 lg:py-28" aria-label={texts.galerie.titre}>
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          eyebrow={texts.galerie.eyebrow}
          titre={texts.galerie.titre}
          sousTitre={texts.galerie.sousTitreCircular}
        />
      </div>

      {/* Carrousel circulaire WebGL (CircularGallery) + secours CSS */}
      <div
        ref={circularBoxRef}
        className="mx-auto h-[380px] w-full max-w-6xl sm:h-[460px] lg:h-[540px]"
        {...(webglAvailable && isActive ? { 'data-webgl-scene': 'gallery-circular' } : {})}
      >
        {webglAvailable && isActive ? (
          <ErrorBoundary fallback={<StaticCarouselFallback items={medias.photos} onOpen={setLightboxIndex} />}>
            <CircularGallery
              items={medias.photos}
              bend={2.4}
              textColor="#5A2A3C"
              borderRadius={0.06}
              font="600 30px 'DM Sans'"
              autoScroll={reducedMotion ? 0 : 0.25}
              scrollSpeed={2.2}
              openOnClick={false}
              onItemClick={(item, index) => {
                const n = medias.photos.length;
                if (typeof index === 'number' && Number.isFinite(index)) {
                  setLightboxIndex(((Math.round(index) % n) + n) % n);
                } else {
                  const idx = medias.photos.findIndex((p) => p.image === item?.image || p === item);
                  if (idx >= 0) setLightboxIndex(idx);
                }
              }}
              intro={!reducedMotion}
              itemAspect={0.75}
            />
          </ErrorBoundary>
        ) : (
          <StaticCarouselFallback items={medias.photos} onOpen={setLightboxIndex} />
        )}
      </div>

      <SimpleLightbox
        items={medias.photos}
        index={lightboxIndex}
        onClose={handleCloseLightbox}
        onNavigate={handleNavigate}
      />

      {/* Masonry plein écran — monté seulement à proximité du viewport (images lazy garanties) */}
      <div ref={masonryRef} className="mx-auto mt-12 w-full max-w-[1440px] px-3 sm:mt-16 sm:px-6">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-deep">Album complet</span>
          <p className="text-sm text-muted">{texts.galerie.sousTitreMasonry}</p>
        </div>

        {masonryNear ? (
          <Masonry
            items={masonryItems}
            columns="auto"
            columnWidth={220}
            gap={14}
            radius={22}
            captions="hover"
            lightbox
            draggable={false}
            parallax={reducedMotion ? 0 : 0.25}
            revealOnScroll={!reducedMotion}
            className="w-full"
            style={{ minHeight: '520px' }}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {medias.masonryPhotos.map((p) => (
              <div key={p.id} className="aspect-[3/4] animate-pulse rounded-[22px] bg-blush/70" />
            ))}
          </div>
        )}
      </div>

      {/* Vidéos — la musique se met en pause pendant la lecture */}
      <div className="mx-auto mt-12 max-w-4xl px-4 sm:mt-20 lg:mt-28">
        <SectionHeading eyebrow={texts.videos.eyebrow} titre={texts.videos.titre} sousTitre={texts.videos.sousTitre} />
        <div className="grid grid-cols-1 gap-8">
          {medias.videos.map((v) => (
            <FadeContent scrub key={v.src}>
              <SmartVideo src={v.src} poster={v.poster} titre={v.titre} legende={v.legende} />
            </FadeContent>
          ))}
        </div>
      </div>
    </section>
  );
}
