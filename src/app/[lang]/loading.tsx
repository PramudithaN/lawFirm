export default function Loading() {
  return (
    <div className="min-h-screen bg-white text-[#0B1220]">
      {/* Top Progress Bar */}
      <div className="fixed inset-x-0 top-0 z-50 h-0.5 bg-[#EFF4FF] overflow-hidden">
        <div className="h-full w-1/3 bg-[#2563EB] animate-pulse rounded-full" />
      </div>

      {/* Header Skeleton */}
      <div className="border-b border-[#E6E8EE] bg-white">
        <div className="mx-auto flex h-16 max-w-[1140px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1220] text-[12px] font-bold text-white">
              FL
            </span>
            <span className="h-4 w-20 rounded-md bg-[#EEF1F6] animate-pulse" />
          </div>
          <div className="hidden md:flex items-center gap-4">
            <span className="h-3.5 w-14 rounded bg-[#EEF1F6] animate-pulse" />
            <span className="h-3.5 w-16 rounded bg-[#EEF1F6] animate-pulse" />
            <span className="h-3.5 w-16 rounded bg-[#EEF1F6] animate-pulse" />
            <span className="h-3.5 w-10 rounded bg-[#EEF1F6] animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <span className="h-8 w-24 rounded-lg bg-[#EEF1F6] animate-pulse" />
            <span className="hidden md:block h-9 w-28 rounded-lg bg-[#0B1220]/10 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Hero Skeleton */}
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6 pt-14 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="h-6 w-52 rounded-full bg-[#EFF4FF] animate-pulse" />
            <div className="space-y-2.5">
              <div className="h-10 w-11/12 rounded-xl bg-[#EEF1F6] animate-pulse" />
              <div className="h-10 w-8/12 rounded-xl bg-[#EEF1F6] animate-pulse" />
            </div>
            <div className="space-y-2 pt-1">
              <div className="h-4 w-full rounded bg-[#F3F5F8] animate-pulse" />
              <div className="h-4 w-4/5 rounded bg-[#F3F5F8] animate-pulse" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-40 rounded-lg bg-[#0B1220]/10 animate-pulse" />
              <div className="h-11 w-36 rounded-lg bg-[#F3F5F8] animate-pulse" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/11] w-full rounded-2xl bg-[#F3F5F8] border border-[#E6E8EE] animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
