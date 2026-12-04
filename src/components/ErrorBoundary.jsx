import { Component } from 'react'

/** Catches render errors so a bug shows a recovery screen instead of a blank page. */
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    // Hook for error tracking (e.g. Sentry) once added.
    console.error('Unhandled UI error:', error, info?.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main
        role="alert"
        className="min-h-screen flex flex-col items-center justify-center text-center gap-3 px-margin bg-surface"
      >
        <div className="w-14 h-14 rounded-full bg-error-container text-on-error-container flex items-center justify-center text-3xl font-bold">
          !
        </div>
        <h1 className="font-headline-lg text-headline-lg text-primary">Something went wrong</h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-xs">
          Your data is safe. Reload the page to continue.
        </p>
        <button
          type="button"
          onClick={() => window.location.assign('/')}
          className="h-12 px-6 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg shadow-brand"
        >
          Reload app
        </button>
      </main>
    )
  }
}
