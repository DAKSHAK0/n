import { AppShell } from "@/components/app-shell";

export default function Loading() {
  return (
    <AppShell>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="glass-panel animate-pulse rounded-[28px] p-8">
          <div className="h-3 w-28 rounded-full bg-white/10" />
          <div className="mt-4 h-12 w-2/3 rounded-2xl bg-white/12" />
          <div className="mt-4 h-4 w-5/6 rounded-full bg-white/8" />
          <div className="mt-2 h-4 w-2/3 rounded-full bg-white/8" />
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="glass-panel-soft rounded-[20px] px-4 py-4">
                <div className="h-3 w-20 rounded-full bg-white/10" />
                <div className="mt-3 h-6 w-28 rounded-full bg-white/12" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel animate-pulse rounded-[24px] p-6">
            <div className="h-3 w-20 rounded-full bg-white/10" />
            <div className="mt-4 h-10 w-full rounded-[18px] bg-white/8" />
            <div className="mt-3 h-10 w-36 rounded-[18px] bg-white/12" />
          </div>
          <div className="glass-panel-soft animate-pulse rounded-[24px] p-5">
            <div className="h-3 w-24 rounded-full bg-white/10" />
            <div className="mt-4 space-y-3">
              <div className="h-4 w-full rounded-full bg-white/8" />
              <div className="h-4 w-full rounded-full bg-white/8" />
              <div className="h-4 w-4/5 rounded-full bg-white/8" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="glass-panel animate-pulse rounded-[20px] p-6">
            <div className="h-3 w-28 rounded-full bg-white/10" />
            <div className="mt-4 h-10 w-24 rounded-2xl bg-white/12" />
            <div className="mt-4 h-px w-full bg-white/8" />
            <div className="mt-4 h-4 w-2/3 rounded-full bg-white/8" />
          </div>
        ))}
      </div>

      <div className="glass-panel animate-pulse rounded-[24px] p-6">
        <div className="h-3 w-28 rounded-full bg-white/10" />
        <div className="mt-4 h-8 w-56 rounded-2xl bg-white/12" />
        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="glass-panel-soft rounded-[20px] p-5">
              <div className="h-5 w-36 rounded-full bg-white/12" />
              <div className="mt-3 h-4 w-full rounded-full bg-white/8" />
              <div className="mt-2 h-4 w-5/6 rounded-full bg-white/8" />
              <div className="mt-5 h-16 rounded-[20px] bg-white/8" />
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
