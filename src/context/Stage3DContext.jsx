import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

/**
 * Arbitrage WebGL : garantit qu'UN SEUL canvas WebGL est monté/actif à la fois
 * sur toute la page (boîte 3D, Aurora, bouquet 3D, CircularGallery, gâteau 3D).
 */

let cachedWebGL = null;

export function detectWebGL() {
  if (cachedWebGL !== null) return cachedWebGL;
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    if (!gl) {
      cachedWebGL = false;
      return false;
    }
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    cachedWebGL = true;
  } catch {
    cachedWebGL = false;
  }
  return cachedWebGL;
}

const Stage3DContext = createContext({
  webglAvailable: false,
  activeId: null,
  register: null,
});

export function Stage3DProvider({ children }) {
  const [webglAvailable] = useState(detectWebGL);
  const [activeId, setActiveId] = useState(null);

  const itemsRef = useRef(new Map()); // id -> { ratio, priority, el }
  const activeIdRef = useRef(null);
  const observerRef = useRef(null);
  const rafRef = useRef(null);

  const evaluate = useCallback(() => {
    if (!webglAvailable || document.visibilityState === 'hidden') {
      if (activeIdRef.current !== null) {
        activeIdRef.current = null;
        setActiveId(null);
      }
      return;
    }

    let best = null;
    let bestScore = -1;
    for (const [id, item] of itemsRef.current) {
      if (!item.el || !item.el.isConnected || item.ratio <= 0.14) continue;
      const bonus = id === activeIdRef.current ? 0.14 : 0; // hystérésis anti-scintillement
      const score = item.ratio + (item.priority || 1) * 0.03 + bonus;
      if (score > bestScore) {
        bestScore = score;
        best = id;
      }
    }

    if (best !== activeIdRef.current) {
      activeIdRef.current = best;
      setActiveId(best);
    }
  }, [webglAvailable]);

  // L'identité de register est 100 % stable (ne dépend que de refs) :
  // les abonnés ne se réinscrivent jamais lors d'un changement de activeId.
  const register = useCallback(
    (id, el, priority = 1) => {
      const prev = itemsRef.current.get(id);
      const sameEl = prev && prev.el === el;
      itemsRef.current.set(id, {
        el,
        ratio: sameEl ? prev.ratio : 0,
        priority,
      });
      if (observerRef.current && el) observerRef.current.observe(el);
      evaluate();

      return () => {
        if (observerRef.current && el) observerRef.current.unobserve(el);
        itemsRef.current.delete(id);
        if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = null;
          evaluate();
        });
      };
    },
    [evaluate],
  );

  useEffect(() => {
    if (!webglAvailable || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          for (const item of itemsRef.current.values()) {
            if (item.el === entry.target) {
              item.ratio = entry.intersectionRatio;
              break;
            }
          }
        });
        evaluate();
      },
      { threshold: [0, 0.14, 0.25, 0.4, 0.55, 0.7, 0.85, 1] },
    );
    observerRef.current = observer;

    for (const item of itemsRef.current.values()) {
      if (item.el) observer.observe(item.el);
    }

    const onVisibility = () => evaluate();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer.disconnect();
      observerRef.current = null;
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [webglAvailable, evaluate]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.active3d = activeId || 'none';
    }
  }, [activeId]);

  const value = useMemo(
    () => ({ webglAvailable, activeId, register }),
    [webglAvailable, activeId, register],
  );

  return <Stage3DContext.Provider value={value}>{children}</Stage3DContext.Provider>;
}

export function useStage3DSlot(id, ref, { priority = 1 } = {}) {
  const ctx = useContext(Stage3DContext);
  const priorityRef = useRef(priority);
  priorityRef.current = priority;

  useEffect(() => {
    if (!ctx.register || !ref.current) return undefined;
    return ctx.register(id, ref.current, priorityRef.current);
  }, [id, ctx.register, ref]);

  return {
    webglAvailable: ctx.webglAvailable,
    isActive: ctx.webglAvailable && ctx.activeId === id,
  };
}
