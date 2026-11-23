/** Kitchen runs on its own dark screen, so it needs its own skeleton. */
export default function KitchenLoading() {
  return (
    <main className="flex flex-1 flex-col gap-3 p-4" aria-busy="true">
      <span className="sr-only">Cargando…</span>
      <div className="flex gap-5 overflow-hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="skeleton h-96 w-[22rem] shrink-0 rounded-2xl" />
        ))}
      </div>
    </main>
  );
}
