import { EditListingSkeleton } from "@/components/feed-skeletons";

export default function EditListingLoading() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <EditListingSkeleton />
    </div>
  );
}
