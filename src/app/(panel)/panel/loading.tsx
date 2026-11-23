/**
 * Shown the instant a panel section is tapped, while the server renders.
 * Every panel page is force-dynamic and reads from São Paulo; without this,
 * React holds the old page for that whole time and the tap reads as ignored.
 * Deliberately generic: a skeleton that guesses the wrong shape is worse.
 */
export default function PanelLoading() {
  return (
    <main
      className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 py-6 sm:px-8 sm:py-9"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Cargando…</span>
      <div className="space-y-3">
        <div className="skeleton h-3 w-28" />
        <div className="skeleton h-10 w-64" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-14" />
          ))}
        </div>
        <div className="skeleton h-72 rounded-2xl" />
      </div>
    </main>
  );
}
