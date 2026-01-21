export default function Loading() {
  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto">
      <div className="h-10 w-48 bg-zinc-100 animate-pulse rounded-md" />
      <div className="h-4 w-96 bg-zinc-50 animate-pulse rounded-md" />
      <div className="space-y-4">
        <div className="h-12 w-full bg-zinc-50 animate-pulse rounded-md" />
        <div className="h-96 w-full bg-zinc-50 animate-pulse rounded-md" />
      </div>
    </div>
  )
}
