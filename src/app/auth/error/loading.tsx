import { AuthErrorSkeleton } from "@/components/feed-skeletons";

export default function AuthErrorLoading() {
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-12">
      <AuthErrorSkeleton />
    </div>
  );
}
