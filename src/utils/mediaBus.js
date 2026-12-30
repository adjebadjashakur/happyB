/**
 * Coordination entre médias sonores (vidéos et notes vocales) :
 * lorsqu'un média démarre, les autres médias en cours se mettent en pause.
 * La musique de fond, elle, est gérée par MusicContext (pauseFor / resumeFor).
 */

const EVENT_NAME = 'farida:audio-focus';

export function notifyAudioFocus(sourceId) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { sourceId } }));
}

export function subscribeAudioFocus(callback) {
  if (typeof window === 'undefined') return () => {};
  const handler = (event) => callback(event.detail?.sourceId);
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
