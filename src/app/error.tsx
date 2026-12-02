'use client';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="app-shell">
      <section className="panel" role="alert">
        <h1>BridgeWatch could not load this view</h1>
        <p>Try again. If the problem persists, reload the application.</p>
        <button type="button" className="btn-primary" onClick={reset}>
          Try again
        </button>
      </section>
    </main>
  );
}
