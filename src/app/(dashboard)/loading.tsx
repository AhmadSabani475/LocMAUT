export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="h-7 w-44 rounded-lg bg-slate-200/80" />
          <div className="h-4 w-72 rounded-lg bg-slate-200/60" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-10 w-32 rounded-xl bg-slate-200/70" />
          <div className="h-10 w-36 rounded-xl bg-slate-200/80" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="card-elevated p-5 h-28 flex flex-col justify-between">
            <div className="h-4 w-24 rounded bg-slate-200/70" />
            <div className="h-8 w-20 rounded bg-slate-200/80" />
          </div>
        ))}
      </div>

      <div className="card-elevated h-72 w-full" />
    </div>
  );
}
