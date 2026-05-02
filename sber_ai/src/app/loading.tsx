export default function Loading() {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        <div className="h-10 w-64 bg-zinc-100 dark:bg-zinc-900 rounded-2xl animate-pulse" />
        <div className="mt-6 h-6 w-full max-w-xl bg-zinc-100 dark:bg-zinc-900 rounded-2xl animate-pulse" />
        <div className="mt-3 h-6 w-full max-w-md bg-zinc-100 dark:bg-zinc-900 rounded-2xl animate-pulse" />
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-card p-6">
              <div className="h-6 w-32 bg-zinc-100 dark:bg-zinc-900 rounded-xl animate-pulse" />
              <div className="mt-4 h-4 w-full bg-zinc-100 dark:bg-zinc-900 rounded-xl animate-pulse" />
              <div className="mt-2 h-4 w-5/6 bg-zinc-100 dark:bg-zinc-900 rounded-xl animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

