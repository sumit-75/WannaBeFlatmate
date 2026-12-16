import { Skeleton } from "@/components/ui/skeleton";

export default function EditListingLoading() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-8">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-8 w-52" />
      <Skeleton className="h-14 w-full rounded-xl" />
      <Skeleton className="h-80 w-full rounded-xl" />
    </div>
  );
}
