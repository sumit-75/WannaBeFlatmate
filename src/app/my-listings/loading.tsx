import { MyListingsSkeleton } from "@/components/feed-skeletons";

export default function MyListingsLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <MyListingsSkeleton />
    </div>
  );
}
