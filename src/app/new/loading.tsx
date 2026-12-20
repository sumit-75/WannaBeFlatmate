import { NewListingSkeleton } from "@/components/feed-skeletons";

export default function NewListingLoading() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <NewListingSkeleton />
    </div>
  );
}
