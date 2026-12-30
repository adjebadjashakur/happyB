import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { medias, texts } from '../data.js';

const MusicContext = createContext(null);

/**
 * Lecture automatique de la musique :
 * 1) Tentative immédiate au chargement (autorisée par certains navigateurs).
 * 2) Si le navigateur exige un geste (politique autoplay iOS/Android/Chrome) :
 *    déblocage automatique au TOUT PREMIER toucher / clic / touche n'importe où,
 *    ainsi qu'au bouton « Ouvrir » du cadeau.
 * 3) La musique se met en pause pendant les vidéos et messages vocaux,
 *    puis reprend automatiquement.
 */
export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const targetVolume = medias.musique.volume ?? 0.65;

  const [status, setStatus] = useState('loading'); // loading | playing | paused | locked | unavailable | ducked
  const [wantsMusic, setWantsMusic] = useState(true); // l'utilisateur veut la musique (pas de pause manuelle)
  const wantsRef = useRef(true);
  const blockersRef = useRef(new Set());
  const fadeTimerRef = useRef(null);
  const unlockedRef = useRef(false);

  const clearFade = () => {
    if (fadeTimerRef.current) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const fadeIn = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    clearFade();
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      audio.volume = targetVolume;
      return;
    }
    audio.volume = 0;
    const steps = 28;
    let step = 0;
    fadeTimerRef.current = window.setInterval(() => {
      step += 1;
      audio.volume = Math.min(targetVolume, (targetVolume * step) / steps);
      if (step >= steps) clearFade();
    }, 90);
  }, [targetVolume]);

  const refreshStatus = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.error) {
      setStatus('unavailable');
      return;
    }
    if (blockersRef.current.size > 0 && !audio.paused) {
      setStatus('ducked');
      return;
    }
    if (blockersRef.current.size > 0 && wantsRef.current) {
      setStatus('ducked');
      return;
    }
    if (!audio.paused) {
      setStatus('playing');
    } else if (!wantsRef.current) {
      setStatus('paused');
    } else {
      setStatus('locked');
    }
  }, []);

  const tryPlay = useCallback(
    (withFade = false) => {
      const audio = audioRef.current;
      if (!audio || !wantsRef.current || blockersRef.current.size > 0) return Promise.resolve(false);
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        return p.then(() => {
          unlockedRef.current = true;
          if (withFade) fadeIn();
          else audio.volume = targetVolume;
          refreshStatus();
          return true;
        }).catch(() => {
          refreshStatus();
          return false;
        });
      }
      refreshStatus();
      return Promise.resolve(true);
    },
    [fadeIn, refreshStatus, targetVolume],
  );

  // Tentative immédiate d'autoplay + déblocage au premier geste utilisateur
  useEffect(() => {
    const audio = document.createElement('audio');
    audio.src = medias.musique.src;
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = targetVolume;
    audio.setAttribute('playsinline', '');
    audio.setAttribute('aria-hidden', 'true');
    audio.dataset.role = 'musique-fond';
    audio.style.display = 'none';
    document.body.appendChild(audio);
    audioRef.current = audio;

    const onError = () => {
      clearFade();
      setStatus('unavailable');
    };
    audio.addEventListener('error', onError);
    audio.addEventListener('loadedmetadata', refreshStatus);
    audio.addEventListener('pause', refreshStatus);
    audio.addEventListener('play', refreshStatus);

    // 1) Lecture automatique dès le chargement
    tryPlay(true);

    // 2) Premier geste utilisateur : déblocage garanti sur mobile (iOS Safari / Chrome Android).
    // On ne retire les écouteurs qu'après confirmation réelle de lecture (ex. touchstart non
    // reconnu sur iOS puis click valide 80 ms plus tard : le second déclenche bien play()).
    let removing = false;
    const unlockOnGesture = () => {
      if (!wantsRef.current) {
        removeGestureListeners();
        return;
      }
      if (blockersRef.current.size > 0) return; // une vidéo ou note vocale joue déjà
      tryPlay(!unlockedRef.current).then((ok) => {
        if ((ok || !wantsRef.current) && !removing) {
          removing = true;
          removeGestureListeners();
        }
      });
    };
    const removeGestureListeners = () => {
      window.removeEventListener('pointerdown', unlockOnGesture, true);
      window.removeEventListener('touchstart', unlockOnGesture, true);
      window.removeEventListener('keydown', unlockOnGesture, true);
      window.removeEventListener('click', unlockOnGesture, true);
    };
    window.addEventListener('pointerdown', unlockOnGesture, true);
    window.addEventListener('touchstart', unlockOnGesture, true);
    window.addEventListener('keydown', unlockOnGesture, true);
    window.addEventListener('click', unlockOnGesture, true);

    return () => {
      removeGestureListeners();
      clearFade();
      audio.pause();
      audio.removeEventListener('error', onError);
      audio.removeEventListener('loadedmetadata', refreshStatus);
      audio.removeEventListener('pause', refreshStatus);
      audio.removeEventListener('play', refreshStatus);
      audio.remove();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Appelée depuis le bouton « Ouvrir » (geste direct) : garantit le démarrage
  const startMusicFromGesture = useCallback(() => {
    wantsRef.current = true;
    setWantsMusic(true);
    return tryPlay(true);
  }, [tryPlay]);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (status === 'playing' || (!audio.paused && blockersRef.current.size === 0)) {
      // Pause manuelle : ne pas relancer automatiquement ensuite
      wantsRef.current = false;
      setWantsMusic(false);
      clearFade();
      audio.pause();
      setStatus('paused');
    } else {
      wantsRef.current = true;
      setWantsMusic(true);
      tryPlay(true);
    }
  }, [status, tryPlay]);

  const pauseFor = useCallback(
    (id) => {
      blockersRef.current.add(id);
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        clearFade();
        audio.pause();
      }
      setStatus(wantsRef.current ? 'ducked' : 'paused');
    },
    [],
  );

  const resumeFor = useCallback(
    (id) => {
      blockersRef.current.delete(id);
      if (blockersRef.current.size === 0 && wantsRef.current) {
        tryPlay(false);
      } else {
        refreshStatus();
      }
    },
    [refreshStatus, tryPlay],
  );

  const value = useMemo(
    () => ({
      status,
      isPlaying: status === 'playing',
      isBlockedByMedia: status === 'ducked',
      wantsMusic,
      toggleMusic,
      startMusicFromGesture,
      pauseFor,
      resumeFor,
      labels: texts.musique,
    }),
    [status, wantsMusic, toggleMusic, startMusicFromGesture, pauseFor, resumeFor],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic doit être utilisé à l’intérieur de <MusicProvider>');
  return ctx;
}

/** Bouton musique flottant, toujours visible. */
export function MusicButton() {
  const { status, isPlaying, toggleMusic, labels } = useMusic();

  let sousLabel = labels.sousLabelPause;
  if (status === 'playing') sousLabel = labels.sousLabelActif;
  else if (status === 'ducked') sousLabel = labels.sousLabelVideo;
  else if (status === 'unavailable') sousLabel = labels.sousLabelAbsent;
  else if (status === 'locked' || status === 'loading') sousLabel = 'Touchez pour écouter';

  return (
    <button
      type="button"
      onClick={toggleMusic}
      disabled={status === 'unavailable'}
      aria-label={isPlaying ? labels.labelPause : labels.labelJouer}
      title={isPlaying ? labels.labelPause : labels.labelJouer}
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-full border border-gold/45 bg-cream/92 px-3.5 py-2.5 text-ink shadow-luxe backdrop-blur-md transition hover:scale-[1.03] active:scale-95 disabled:opacity-60 sm:bottom-6 sm:right-6 sm:px-4"
      style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <span className="flex h-5 w-5 items-end justify-center gap-[2.5px]" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-[3.5px] rounded-full bg-rose-deep ${isPlaying ? 'eq-bar' : 'eq-bar-paused'}`}
            style={{ height: '18px' }}
          />
        ))}
      </span>
      <span className="hidden text-xs font-medium tracking-wide sm:inline">{sousLabel}</span>
      <span className="sr-only">{sousLabel}</span>
    </button>
  );
}
