import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/section-card";

export default function PeopleLoading() {
  return (
    <AppShell>
      <div className="animate-pulse space-y-6">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <SectionCard className="p-8">
            <div className="h-3 w-24 rounded-full bg-white/10" />
            <div className="mt-4 h-12 w-60 rounded-2xl bg-white/12" />
            <div className="mt-4 h-4 w-2/3 rounded-full bg-white/8" />
            <div className="mt-2 h-4 w-1/2 rounded-full bg-white/8" />
          </SectionCard>

          <SectionCard className="p-6">
            <div className="h-3 w-20 rounded-full bg-white/10" />
            <div className="mt-4 h-8 w-40 rounded-2xl bg-white/12" />
            <div className="mt-4 h-20 rounded-[20px] bg-white/8" />
          </SectionCard>
        </div>

        <SectionCard className="p-6">
          <div className="h-12 w-full rounded-[18px] bg-white/8" />
          <div className="mt-4 h-4 w-48 rounded-full bg-white/10" />
        </SectionCard>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="glass-panel rounded-[20px] p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-white/10" />
                <div className="flex-1">
                  <div className="h-5 w-32 rounded-full bg-white/12" />
                  <div className="mt-2 h-4 w-40 rounded-full bg-white/8" />
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                <div className="h-7 w-16 rounded-full bg-white/8" />
                <div className="h-7 w-20 rounded-full bg-white/8" />
                <div className="h-7 w-16 rounded-full bg-white/8" />
              </div>
              <div className="mt-5 h-4 w-full rounded-full bg-white/8" />
              <div className="mt-2 h-4 w-5/6 rounded-full bg-white/8" />
              <div className="mt-6 flex items-center justify-between">
                <div className="h-4 w-24 rounded-full bg-white/8" />
                <div className="h-10 w-28 rounded-full bg-white/12" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
