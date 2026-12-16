export function SkeletonCardGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col gap-4 rounded-card border border-hairline bg-card p-5 shadow-card"
        >
          <div className="flex items-center justify-between">
            <div className="h-6 w-24 shimmer rounded-full bg-raised" />
            <div className="h-8 w-16 shimmer rounded-control bg-raised" />
          </div>
          <div className="space-y-2">
            <div className="h-5 w-3/4 shimmer rounded-lg bg-raised" />
            <div className="h-4 w-full shimmer rounded-lg bg-raised" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-14 shimmer rounded-control bg-raised" />
            <div className="h-14 shimmer rounded-control bg-raised" />
          </div>
          <div className="border-t border-hairline pt-4">
            <div className="h-10 w-full shimmer rounded-control bg-raised" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonListRows({ count = 4 }: { count?: number }) {
  return (
    <div className="flex w-full flex-col gap-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col justify-between gap-4 rounded-card border border-hairline bg-card p-5 shadow-card sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 shrink-0 shimmer rounded-full bg-raised" />
            <div className="space-y-2">
              <div className="h-4 w-40 shimmer rounded-lg bg-raised" />
              <div className="h-3.5 w-28 shimmer rounded-lg bg-raised" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-24 shimmer rounded-control bg-raised" />
            <div className="h-9 w-24 shimmer rounded-control bg-raised" />
          </div>
        </div>
      ))}
    </div>
  );
}
