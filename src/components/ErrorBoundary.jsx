import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (this.props.onError) this.props.onError(error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

/**
 * Barrière d'erreur racine : jamais d'écran blanc.
 * En cas d'erreur transitoire (ex. animation tierce au montage), elle remonte
 * automatiquement l'arbre une fois (nouvelle clé React). Si l'erreur persiste,
 * elle affiche un écran d'accueil chaleureux avec bouton de rechargement.
 */
export class RootErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { attempts: 0, failed: false };
  }

  static getDerivedStateFromError() {
    return null;
  }

  componentDidCatch(error) {
    // Journalisation non bloquante
    if (typeof console !== 'undefined' && console.warn) {
      console.warn('[Anniversaire] Récupération automatique après une erreur :', error?.message || error);
    }
    this.setState((prev) => {
      const attempts = prev.attempts + 1;
      return { attempts, failed: attempts >= 3 };
    });
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="bg-cream text-ink flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <p className="font-script text-berry text-5xl sm:text-6xl">Farida</p>
          <h1 className="font-serif mt-4 text-2xl font-semibold sm:text-3xl">
            Un petit instant de magie…
          </h1>
          <p className="text-muted mt-3 max-w-md text-base leading-relaxed">
            La page a rencontré un petit contretemps. Recharge simplement la page pour retrouver ton
            anniversaire.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="bg-berry text-cream mt-8 rounded-full px-7 py-3 text-sm font-semibold tracking-wide shadow-lg transition hover:brightness-110"
          >
            Recharger la page
          </button>
        </main>
      );
    }

    return <React.Fragment key={this.state.attempts}>{this.props.children}</React.Fragment>;
  }
}
