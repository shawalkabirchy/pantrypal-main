export default function DashboardLoading() {
  return (
    <main className="space-y-6">
      <section className="space-y-2">
        <div className="h-8 w-52 animate-pulse rounded-lg bg-white/8" />
        <div className="h-4 w-80 animate-pulse rounded bg-white/6" />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="rounded-2xl border border-white/6 bg-white/3 p-5">
            <div className="mb-3 h-3 w-24 animate-pulse rounded bg-white/8" />
            <div className="h-8 w-16 animate-pulse rounded bg-white/8" />
          </div>
        ))}
      </section>

      <section className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="rounded-2xl border border-white/6 bg-white/3 p-4">
            <div className="mb-2 h-4 w-40 animate-pulse rounded bg-white/8" />
            <div className="h-3 w-full animate-pulse rounded bg-white/6" />
          </div>
        ))}
      </section>
    </main>
  );
}
