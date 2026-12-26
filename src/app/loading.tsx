import { FeedSectionSkeleton } from "@/components/feed-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomeLoading() {
  return (
    <div className="flex w-full flex-col gap-8">
      <div className="bg-muted/40 px-4 py-12">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-4">
          <Skeleton className="h-14 w-full max-w-2xl" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <div className="mt-4 grid w-full gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-36 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 pb-8">
        <FeedSectionSkeleton />
      </div>
    </div>
  );
}
