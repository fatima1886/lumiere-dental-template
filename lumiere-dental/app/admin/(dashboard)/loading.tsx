// Shown inside the dashboard frame while a page's data is loading.
export default function DashboardLoading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse">
      <div className="h-8 w-48 rounded-lg bg-line" />
      <div className="mt-2 h-4 w-72 max-w-full rounded bg-line" />
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-32 rounded-xl border border-line bg-white" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="h-64 rounded-xl border border-line bg-white lg:col-span-2" />
        <div className="h-64 rounded-xl border border-line bg-white" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}