import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

let videoInstanceCounter = 0;

import { texts } from '../data.js';
import { useMusic } from '../context/MusicContext.jsx';
import { useInView } from '../utils/motion.js';
import { notifyAudioFocus, subscribeAudioFocus } from '../utils/mediaBus.js';

/** Image lazy avec bloc propre si le fichier est absent. */
export function SafeImage({ src, alt = '', className = '', wrapperClassName = '', ...rest }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-blush via-cream to-cream-deep p-6 text-center ${wrapperClassName || className}`}
        role="img"
        aria-label={alt || texts.placeholders.photoTitre}
      >
        <span className="text-3xl text-rose" aria-hidden="true">❀</span>
        <p className="font-serif text-lg font-semibold text-ink">{texts.placeholders.photoTitre}</p>
        <p className="max-w-[26ch] text-xs leading-relaxed text-muted">{texts.placeholders.photoTexte}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(s).padStart(2, '0')}`;
}

const ICONS = {
  play: (
    <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true">
      <path d="M8 5.2v13.6L19 12 8 5.2z" />
    </svg>
  ),
  pause: (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
    </svg>
  ),
  volume: (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6.5 9H3v6h3.5L11 19V5z" className="fill-current" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  ),
  muted: (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6.5 9H3v6h3.5L11 19V5z" className="fill-current" />
      <path d="m16 9 5 6M21 9l-5 6" />
    </svg>
  ),
  fullscreen: (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </svg>
  ),
  exitFullscreen: (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    </svg>
  ),
};

/**
 * Lecteur vidéo cinéma sur mesure :
 * - image jamais recadrée (object-contain + ratio réel détecté) ;
 * - contrôles tactiles (lecture/pause, barre de progression, temps, son, plein écran) ;
 * - lecture/pause au toucher de l'image, barre auto-masquée pendant la lecture ;
 * - met en pause la musique de fond (et les autres vidéos / notes vocales),
 *   puis relance la musique à la pause, à la fin ou en quittant la zone ;
 * - plein écran compatible iOS (webkitEnterFullscreen) et Android/Desktop.
 */
export function SmartVideo({ src, poster, titre, legende }) {
  const videoRef = useRef(null);
  const stageRef = useRef(null);
  const controlsTimerRef = useRef(null);
  const instanceRef = useRef(null);
  if (instanceRef.current === null) {
    videoInstanceCounter += 1;
    instanceRef.current = videoInstanceCounter;
  }
  const blockId = `video-instance-${instanceRef.current}`;
  const [wrapRef, inView] = useInView({ threshold: 0.18 });
  const { pauseFor, resumeFor } = useMusic();
  const labels = texts.videos.labels;

  const [started, setStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [aspect, setAspect] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const clearHideTimer = useCallback(() => {
    if (controlsTimerRef.current) {
      window.clearTimeout(controlsTimerRef.current);
      controlsTimerRef.current = null;
    }
  }, []);

  const pokeControls = useCallback(() => {
    setControlsVisible(true);
    clearHideTimer();
    controlsTimerRef.current = window.setTimeout(() => {
      const v = videoRef.current;
      if (v && !v.paused && !v.ended) setControlsVisible(false);
    }, 2400);
  }, [clearHideTimer]);

  // Libère toujours le blocage de la musique au démontage.
  useEffect(() => {
    return () => {
      clearHideTimer();
      resumeFor(blockId);
    };
  }, [blockId, resumeFor, clearHideTimer]);

  // Pause automatique quand la vidéo quitte l'écran.
  useEffect(() => {
    const v = videoRef.current;
    if (v && !inView && !v.paused) {
      v.pause();
    }
  }, [inView]);

  // Une autre vidéo ou note vocale démarre -> on met celle-ci en pause.
  useEffect(() => {
    return subscribeAudioFocus((sourceId) => {
      const v = videoRef.current;
      if (sourceId && sourceId !== blockId && v && !v.paused) {
        v.pause();
      }
    });
  }, [blockId]);

  // Suivi du plein écran (standard + WebKit iOS).
  useEffect(() => {
    const onFsChange = () => {
      const docFs = document.fullscreenElement || document.webkitFullscreenElement;
      setIsFullscreen(Boolean(docFs));
      setControlsVisible(true);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const handlePlay = useCallback(() => {
    const v = videoRef.current;
    setStarted(true);
    setIsPlaying(true);
    setIsEnded(false);
    setIsBuffering(false);
    pauseFor(blockId);
    notifyAudioFocus(blockId);
    pokeControls();
    if (v && v.ended) v.currentTime = 0;
  }, [blockId, pauseFor, pokeControls]);

  const handlePauseOrEnd = useCallback(() => {
    setIsPlaying(false);
    setIsBuffering(false);
    resumeFor(blockId);
    setControlsVisible(true);
    clearHideTimer();
  }, [blockId, resumeFor, clearHideTimer]);

  const startPlayback = useCallback(async () => {
    const v = videoRef.current;
    if (!v || failed) return;
    // On réserve le blocage AVANT d'informer les autres médias :
    // leur mise en pause ne relancera jamais la musique de fond par effet de bord.
    pauseFor(blockId);
    notifyAudioFocus(blockId);
    try {
      v.muted = muted;
      if (!muted) v.volume = 1;
      if (v.ended) {
        v.currentTime = 0;
        setIsEnded(false);
      }
      await v.play();
    } catch (err) {
      resumeFor(blockId);
      setIsPlaying(false);
      // Ne masquer la vidéo que si le format/fichier est réellement illisible
      // (AbortError ou NotAllowedError ne doivent jamais cacher le lecteur).
      if (v.error || (err && err.name === 'NotSupportedError')) {
        setFailed(true);
      }
      setControlsVisible(true);
    }
  }, [blockId, failed, muted, pauseFor, resumeFor]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v || failed) return;
    if (v.paused || v.ended) {
      startPlayback();
    } else {
      v.pause();
    }
  }, [failed, startPlayback]);

  const handleSeek = (event) => {
    const v = videoRef.current;
    if (!v) return;
    const next = Number(event.target.value);
    if (Number.isFinite(next)) {
      v.currentTime = next;
      setCurrentTime(next);
      setIsEnded(next >= (duration || v.duration || 0) - 0.05 ? v.ended : false);
      pokeControls();
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !v.muted;
    v.muted = nextMuted;
    if (!nextMuted && v.volume === 0) v.volume = 0.85;
    setMuted(v.muted);
    pokeControls();
  };

  const toggleFullscreen = async () => {
    const stage = stageRef.current;
    const v = videoRef.current;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        await (document.exitFullscreen?.() || document.webkitExitFullscreen?.());
      } else if (stage?.requestFullscreen) {
        await stage.requestFullscreen();
      } else if (v?.webkitEnterFullscreen) {
        v.webkitEnterFullscreen();
      } else if (v?.requestFullscreen) {
        await v.requestFullscreen();
      }
    } catch {
      setControlsVisible(true);
    }
    setControlsVisible(true);
  };

  const handleVideoKeyDown = (event) => {
    if (!started) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      togglePlay();
    } else if (event.key === 'ArrowRight' && videoRef.current) {
      videoRef.current.currentTime = Math.min(videoRef.current.currentTime + 5, duration || videoRef.current.duration || 0);
    } else if (event.key === 'ArrowLeft' && videoRef.current) {
      videoRef.current.currentTime = Math.max(videoRef.current.currentTime - 5, 0);
    }
  };

  const handleLoadedMetadata = (event) => {
    const v = event.currentTarget;
    if (Number.isFinite(v.duration) && v.duration > 0) setDuration(v.duration);
    if (v.videoWidth > 0 && v.videoHeight > 0) {
      setAspect(v.videoWidth / v.videoHeight);
    }
    v.setAttribute('webkit-playsinline', '');
    setFailed(false);
  };

  const handleMediaError = (event) => {
    const v = event.currentTarget;
    // Certaines erreurs réseau temporaires ou d'interruption ne portent pas d'objet MediaError.
    if (v && v.error) {
      setFailed(true);
      setIsPlaying(false);
      setIsBuffering(false);
      resumeFor(blockId);
    }
  };

  const stageAspect = useMemo(() => {
    if (aspect && Number.isFinite(aspect) && aspect > 0) {
      // Garde un cadre élégant sans jamais recadrer la vidéo (object-contain à l'intérieur).
      return Math.min(Math.max(aspect, 9 / 16), 16 / 9).toFixed(4);
    }
    return '3 / 4';
  }, [aspect]);

  const seekPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div ref={wrapRef} className="card-luxe overflow-hidden rounded-[28px]" data-video-player>
      <div
        ref={stageRef}
        className="video-stage relative flex w-full items-center justify-center overflow-hidden bg-[#24141e]"
        style={isFullscreen ? undefined : { aspectRatio: stageAspect, maxHeight: '74vh' }}
        onPointerMove={started ? pokeControls : undefined}
        onPointerDown={started ? pokeControls : undefined}
      >
        {!failed ? (
          <>
            <video
              key={retryKey}
              ref={videoRef}
              src={src}
              poster={poster}
              controls={false}
              playsInline
              preload="metadata"
              tabIndex={started ? 0 : -1}
              aria-label={titre || labels.lire}
              onClick={started ? togglePlay : undefined}
              onKeyDown={handleVideoKeyDown}
              onLoadedMetadata={handleLoadedMetadata}
              onDurationChange={(e) => {
                const d = e.currentTarget.duration;
                if (Number.isFinite(d) && d > 0) setDuration(d);
              }}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
              onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
              onPlay={handlePlay}
              onPlaying={() => {
                setIsBuffering(false);
                setIsPlaying(true);
              }}
              onWaiting={() => setIsBuffering(true)}
              onCanPlay={() => setIsBuffering(false)}
              onPause={() => {
                handlePauseOrEnd();
                setIsEnded(Boolean(videoRef.current?.ended));
              }}
              onEnded={() => {
                handlePauseOrEnd();
                setIsEnded(true);
              }}
              onError={handleMediaError}
              className={`h-full w-full object-contain ${started ? 'cursor-pointer' : ''}`}
            />

            {/* Indicateur de chargement réseau */}
            {started && isBuffering && !isEnded && (
              <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3">
                <span
                  className="h-14 w-14 animate-spin rounded-full border-4 border-cream/25 border-t-gold-light shadow-lg"
                  role="status"
                  aria-label={texts.videos.chargement}
                />
                <span className="rounded-full bg-[#1b0d16]/70 px-3.5 py-1 text-xs text-cream/90 backdrop-blur">
                  {texts.videos.chargement}
                </span>
              </div>
            )}

            {/* Grand bouton de lancement initial (affiche le poster sans le rogner) */}
            {!started && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startPlayback();
                }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-gradient-to-t from-[#24141e]/78 via-[#24141e]/18 to-[#24141e]/10 px-5 text-center transition hover:from-[#24141e]/85"
                aria-label={`${texts.videos.boutonLecture}${titre ? ` — ${titre}` : ''}`}
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-gold-light/80 bg-cream/95 text-rose-deep shadow-luxe transition-transform duration-300 hover:scale-110 sm:h-24 sm:w-24">
                  <svg viewBox="0 0 24 24" className="ml-1.5 h-10 w-10 fill-current" aria-hidden="true">
                    <path d="M8 5.2v13.6L19 12 8 5.2z" />
                  </svg>
                </span>
                <span className="flex flex-wrap items-center justify-center gap-2 rounded-full bg-cream/95 px-5 py-2.5 text-sm font-semibold text-ink shadow-card backdrop-blur">
                  {texts.videos.boutonLecture}
                  {duration > 0 ? (
                    <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-bold text-berry">{formatTime(duration)}</span>
                  ) : null}
                </span>
                <span className="max-w-xs rounded-2xl bg-[#1b0d16]/55 px-4 py-2 text-xs font-medium leading-relaxed text-cream backdrop-blur">
                  {texts.videos.messageMusique}
                </span>
              </button>
            )}

            {/* Bouton central « Revoir » à la fin de la vidéo */}
            {started && isEnded && !isPlaying && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startPlayback();
                }}
                className="absolute left-1/2 top-[38%] z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 rounded-full bg-cream/95 px-6 py-3.5 text-sm font-semibold text-berry shadow-luxe transition hover:scale-105"
                aria-label={labels.relire}
              >
                <span className="text-xl leading-none" aria-hidden="true">↻</span>
                {texts.videos.relire}
              </button>
            )}

            {/* Barre de contrôles personnalisée */}
            {started && (
              <div
                className={`absolute inset-x-0 bottom-0 z-30 transition-opacity duration-300 ${
                  controlsVisible || !isPlaying ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
              >
                <div className="bg-gradient-to-t from-[#1b0d16]/95 via-[#1b0d16]/65 to-transparent px-3 pb-3 pt-10 sm:px-5 sm:pb-4">
                  <input
                    type="range"
                    min={0}
                    max={duration > 0 ? duration : 0}
                    step={0.05}
                    value={Math.min(currentTime, duration || currentTime)}
                    onChange={handleSeek}
                    aria-label={labels.progression}
                    aria-valuetext={`${formatTime(currentTime)} sur ${formatTime(duration)}`}
                    className="video-seek block w-full"
                    style={{ '--seek-pct': `${seekPct}%` }}
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-cream">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={isPlaying ? labels.pause : isEnded ? labels.relire : labels.lire}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/95 text-berry shadow transition hover:bg-white"
                      >
                        {isPlaying ? ICONS.pause : ICONS.play}
                      </button>
                      <span className="font-sans text-xs font-medium tabular-nums text-cream/95 sm:text-sm">
                        {formatTime(currentTime)} <span className="text-cream/50">/</span> {formatTime(duration)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={muted ? labels.sonActiver : labels.sonCouper}
                        aria-pressed={muted}
                        title={muted ? labels.sonActiver : labels.sonCouper}
                        className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
                          muted ? 'border-gold-light/60 bg-gold/25 text-gold-light' : 'border-cream/25 bg-white/10 text-cream hover:bg-white/20'
                        }`}
                      >
                        {muted ? ICONS.muted : ICONS.volume}
                      </button>
                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        aria-label={isFullscreen ? labels.quitterPleinEcran : labels.pleinEcran}
                        title={isFullscreen ? labels.quitterPleinEcran : labels.pleinEcran}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 bg-white/10 text-cream transition hover:bg-white/20"
                      >
                        {isFullscreen ? ICONS.exitFullscreen : ICONS.fullscreen}
                      </button>
                    </div>
                  </div>
                  {isPlaying ? (
                    <p className="mt-1.5 text-[10px] text-cream/70 sm:text-[11px]">{texts.videos.messageMusique}</p>
                  ) : null}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex min-h-[320px] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-blush via-cream to-cream-deep p-8 text-center">
            <span className="text-4xl" aria-hidden="true">🎬</span>
            <p className="font-serif text-xl font-semibold text-ink">{texts.videos.erreurTitre}</p>
            <p className="max-w-xs text-sm text-muted">{texts.videos.erreurTexte}</p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setFailed(false);
                  setRetryKey((k) => k + 1);
                }}
                className="btn-rose px-5 py-2.5 text-xs font-semibold"
              >
                {texts.videos.erreurReessayer}
              </button>
              <a
                href={src}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-rose/40 bg-cream px-4 py-2.5 text-xs font-semibold text-berry transition hover:bg-blush"
              >
                {texts.videos.ouvrirFichier}
              </a>
            </div>
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-2xl font-semibold text-ink">{titre}</h3>
          {duration > 0 ? (
            <span className="mt-0.5 shrink-0 rounded-full bg-blush px-3 py-1 text-[11px] font-semibold text-berry">
              {formatTime(duration)}
            </span>
          ) : null}
        </div>
        {legende ? <p className="mt-1.5 text-sm leading-relaxed text-muted">{legende}</p> : null}
      </div>
    </div>
  );
}
