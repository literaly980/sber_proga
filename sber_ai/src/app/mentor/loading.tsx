export default function Loading() {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 space-y-6">
        <div className="h-10 w-72 bg-zinc-100 dark:bg-zinc-900 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card p-6 min-h-[420px] animate-pulse" />
          <div className="lg:col-span-5 glass-card p-6 min-h-[420px] animate-pulse" />
        </div>
      </div>
    </div>
  );
}

