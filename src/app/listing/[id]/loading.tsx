import { ListingDetailSkeleton } from "@/components/feed-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function ListingDetailLoading() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
      <Skeleton className="h-5 w-44" />
      <ListingDetailSkeleton />
    </div>
  );
}
