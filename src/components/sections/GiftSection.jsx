import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { beneficiaireInfo, texts } from '../../data.js';
import SectionHeading from '../../components/SectionHeading.jsx';
import StarBorder from '../../components/reactbits/StarBorder.jsx';
import FadeContent from '../../components/reactbits/FadeContent.jsx';

export default function GiftSection() {
  const [open, setOpen] = useState(false);
  const [copyState, setCopyState] = useState('idle'); // idle | ok | error
  const closeBtnRef = useRef(null);
  const triggerBtnRef = useRef(null);

  const closeModal = useCallback(() => {
    setOpen(false);
    setCopyState('idle');
    window.setTimeout(() => triggerBtnRef.current?.focus(), 20);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [open, closeModal]);

  const copyNumber = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(beneficiaireInfo.numeroCopie);
      } else {
        const ta = document.createElement('textarea');
        ta.value = beneficiaireInfo.numeroCopie;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (!ok) throw new Error('copy failed');
      }
      setCopyState('ok');
      window.setTimeout(() => setCopyState('idle'), 2600);
    } catch {
      setCopyState('error');
    }
  };

  const info = beneficiaireInfo;
  const { cadeau } = texts;

  return (
    <section id="cadeau" className="bg-atelier relative overflow-hidden px-4 py-12 sm:py-20 lg:py-28" aria-label={cadeau.titre}>
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow={cadeau.eyebrow} titre={cadeau.titre} sousTitre={cadeau.sousTitre} />

        <FadeContent scrub>
          <div className="card-luxe gold-frame mx-auto flex max-w-xl flex-col items-center rounded-[36px] px-6 py-10 text-center sm:px-12 sm:py-14">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-gold/40 bg-blush/70 text-4xl shadow-card" aria-hidden="true">
              🎁
            </div>
            <p className="font-script mt-5 text-4xl text-berry sm:text-5xl">Pour Farida</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
              Un geste simple, directement entre vos mains, sans intermédiaire.
            </p>

            <div ref={triggerBtnRef} className="mt-8">
              <StarBorder
                as="button"
                onClick={() => setOpen(true)}
                theme="light"
                backgroundColor="#BE5375"
                textColor="#FFF9F3"
                borderColor="rgba(255,255,255,0.35)"
                color="#FFE3A3"
                radius={999}
                duration={4.2}
                stars={3}
                sparkle
                className="px-8 py-4 text-base font-semibold shadow-luxe"
              >
                {cadeau.bouton}
              </StarBorder>
            </div>

            <p className="mt-6 text-[11px] leading-relaxed text-muted">
              🔒 {info.aucunPaiement}
            </p>
          </div>
        </FadeContent>
      </div>

      {open
        ? createPortal(
            <div
              className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/60 p-3 backdrop-blur-sm sm:items-center sm:p-6"
              role="dialog"
              aria-modal="true"
              aria-labelledby="mixx-modal-title"
              onClick={closeModal}
            >
              <div
                className="card-luxe relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[30px] bg-cream p-6 shadow-luxe sm:p-8"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-deep">Mobile Money · Togo</p>
                    <h3 id="mixx-modal-title" className="mt-1 font-serif text-xl font-semibold leading-snug text-ink sm:text-2xl">
                      {info.titreFenetre}
                    </h3>
                  </div>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={closeModal}
                    aria-label={cadeau.boutonFermer}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-blush/50 text-ink transition hover:bg-blush"
                  >
                    ✕
                  </button>
                </div>

                <p className="mt-3 text-xs font-semibold text-berry">{info.modalTitre}</p>

                {/* Numéro bien en évidence */}
                <div className="mt-4 flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-gold/45 bg-gradient-to-br from-blush to-cream p-5 sm:flex-row">
                  <div className="text-center sm:text-left">
                    <span className="block text-[11px] font-semibold uppercase tracking-widest text-muted">{info.modalTitre}</span>
                    <span className="mt-1 block select-all font-serif text-2xl font-bold tracking-wide text-berry sm:text-3xl">
                      {info.numero}
                    </span>
                  </div>
                  <button type="button" onClick={copyNumber} className="btn-rose shrink-0 px-5 py-2.5 text-xs font-semibold sm:text-sm">
                    {copyState === 'ok'
                      ? cadeau.boutonCopieOk
                      : copyState === 'error'
                        ? cadeau.boutonCopieErreur
                        : cadeau.boutonCopier}
                  </button>
                </div>

                {/* Bénéficiaire à vérifier avant l'envoi */}
                <div className="mt-5 rounded-2xl border border-rose/30 bg-blush/40 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-berry">{cadeau.labelBeneficiaire}</p>
                  <p className="mt-1 font-serif text-lg font-semibold text-ink">{info.beneficiaire}</p>
                  <p className="mt-2 text-xs leading-relaxed text-ink/80">{info.instructions}</p>
                </div>

                <ol className="mt-5 space-y-2.5 text-xs leading-relaxed text-ink/85 sm:text-sm">
                  {info.etapes.map((step, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/20 font-serif text-xs font-bold text-gold-deep">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>

                <p className="mt-4 rounded-xl bg-rose-deep/10 px-4 py-3 text-center text-xs font-bold text-rose-deep">
                  ⚠ {info.rappelVerification}
                </p>

                <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">{info.aucunPaiement}</p>

                <div className="mt-6 flex justify-center">
                  <button type="button" onClick={closeModal} className="btn-cream px-7 py-2.5 text-xs font-semibold sm:text-sm">
                    {cadeau.boutonFermer}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
