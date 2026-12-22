import { FeedSectionSkeleton } from "@/components/feed-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomeLoading() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-3 pt-4 pb-10 sm:px-4 sm:pt-6">
        <Skeleton className="aspect-[16/9] w-full rounded-2xl sm:aspect-[21/9]" />
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr] lg:items-end">
          <div className="flex flex-col gap-4">
            <Skeleton className="h-12 w-full max-w-xl" />
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-5 w-full max-w-lg" />
          </div>
          <div className="flex flex-col gap-3">
            <Skeleton className="h-10 w-full max-w-sm" />
            <Skeleton className="h-12 w-full max-w-md rounded-full" />
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 pb-8">
        <FeedSectionSkeleton />
      </div>
    </div>
  );
}
