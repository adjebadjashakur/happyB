import React, { useEffect, useRef, useState } from 'react';
import { texts } from '../../data.js';
import { useMusic } from '../../context/MusicContext.jsx';
import { notifyAudioFocus, subscribeAudioFocus } from '../../utils/mediaBus.js';
import SectionHeading from '../../components/SectionHeading.jsx';
import SpotlightCard from '../../components/reactbits/SpotlightCard.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';

function WishAudioPlayer({ src, label, id }) {
  const { pauseFor, resumeFor } = useMusic();
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);
  const blockId = `voeu-audio-${id}`;

  useEffect(() => {
    setMissing(false);
    const audio = new Audio(src);
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onEnded = () => {
      setPlaying(false);
      resumeFor(blockId);
    };
    const onPause = () => {
      setPlaying(false);
      resumeFor(blockId);
    };
    const onError = () => {
      // N'affiche l'erreur que si l'utilisateur a tenté d'écouter ou si le fichier manque vraiment
      if (audio.error) {
        setMissing(true);
      }
      setPlaying(false);
      resumeFor(blockId);
    };

    audio.addEventListener('ended', onEnded);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      resumeFor(blockId);
      audioRef.current = null;
    };
  }, [src, blockId, resumeFor]);

  // Une vidéo ou une autre note vocale démarre -> on coupe cette note vocale.
  useEffect(() => {
    return subscribeAudioFocus((sourceId) => {
      const audio = audioRef.current;
      if (sourceId && sourceId !== blockId && audio && !audio.paused) {
        audio.pause();
      }
    });
  }, [blockId]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    pauseFor(blockId);
    notifyAudioFocus(blockId);
    try {
      await audio.play();
      setPlaying(true);
      setMissing(false);
    } catch {
      setMissing(true);
      setPlaying(false);
      resumeFor(blockId);
    }
  };

  return (
    <div className="mt-5 rounded-2xl border border-gold/30 bg-blush/45 p-3.5" data-wish-audio>
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={toggle}
          disabled={missing}
          className="btn-rose px-4 py-2 text-xs font-semibold disabled:opacity-50"
          aria-pressed={playing}
        >
          {playing ? '❚❚ ' : '▶ '}
          {playing ? texts.voeux.boutonPause : texts.voeux.boutonEcouter}
        </button>

        <div className="flex h-6 items-end gap-1" aria-hidden="true">
          {[0, 1, 2, 3].map((b) => (
            <span
              key={b}
              className={`w-1 rounded-full bg-rose-deep/70 ${playing ? 'eq-bar' : 'eq-bar-paused'}`}
              style={{ height: `${12 + (b % 2) * 8}px`, animationDelay: `${b * 0.15}s` }}
            />
          ))}
        </div>
      </div>
      <p className="mt-2 text-[11px] text-muted">{label}</p>
      {missing ? <p className="mt-2 text-xs font-medium text-rose-deep">{texts.voeux.audioManquant}</p> : null}
    </div>
  );
}

export default function WishesSection() {
  const { voeux } = texts;

  return (
    <section id="voeux" className="bg-section-blush relative overflow-hidden px-4 py-12 sm:py-20 lg:py-28" aria-label={voeux.titre}>
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow={voeux.eyebrow} titre={voeux.titre} sousTitre={voeux.sousTitre} />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {voeux.messages.map((msg, i) => (
            <FadeContent scrub key={msg.id} delay={i * 90} duration={800} className="h-full">
              <SpotlightCard
                theme="light"
                spotlightColor="#F3B8CD"
                intensity={0.85}
                spotlightSize={280}
                borderGlow={0.7}
                className="flex h-full flex-col justify-between rounded-[24px] p-4 sm:rounded-[28px] sm:p-8"
                style={{
                  background: 'linear-gradient(155deg, rgba(255,252,248,0.96), rgba(255,246,242,0.9))',
                  borderRadius: '24px',
                  boxShadow: '0 18px 44px -24px rgba(157, 82, 107, 0.26)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl leading-none text-gold" aria-hidden="true">“</span>
                    <span className="text-xs font-medium text-rose-deep">♥</span>
                  </div>
                  <p className="mt-2 font-serif text-[19px] leading-relaxed text-ink sm:text-[21px]">{msg.texte}</p>
                </div>

                <div className="mt-6">
                  {msg.audio ? (
                    <WishAudioPlayer src={msg.audio} label={voeux.labelAudio} id={msg.id} />
                  ) : voeux.emplacementAudio ? (
                    <div className="rounded-2xl border border-dashed border-rose/35 bg-blush/30 px-3.5 py-2.5 text-[11px] text-muted">
                      🎙 {voeux.emplacementAudio}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-gold/80" aria-hidden="true">
                      <span className="h-px w-8 bg-gold/40" />
                      <span className="text-xs">✦</span>
                    </div>
                  )}

                  <div className="mt-4 border-t border-gold/20 pt-4">
                    <p className="font-script text-3xl text-berry">{msg.auteur}</p>
                    {msg.relation ? <p className="text-xs text-muted">{msg.relation}</p> : null}
                  </div>
                </div>
              </SpotlightCard>
            </FadeContent>
          ))}
        </div>

        {voeux.consigneAudio ? (
          <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-muted">{voeux.consigneAudio}</p>
        ) : null}
      </div>
    </section>
  );
}
