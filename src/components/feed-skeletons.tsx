import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function FeedFiltersSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Skeleton className="h-8 w-full rounded-lg md:w-72" />
        <div className="flex flex-1 flex-col gap-2 md:max-w-2xl md:flex-row md:items-center">
          <div className="flex items-center gap-2 md:shrink-0">
            <Skeleton className="h-8 flex-1 rounded-lg md:w-44 md:flex-none" />
            <Skeleton className="h-8 w-20 rounded-lg md:hidden" />
          </div>
          <Skeleton className="h-8 w-full rounded-lg" />
        </div>
      </div>
      <Skeleton className="hidden h-16 w-full rounded-xl md:block" />
    </div>
  );
}

export function FeedGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="gap-0 overflow-hidden py-0">
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <CardContent className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-3/4" />
            <div className="flex gap-1.5 pt-1">
              <Skeleton className="h-5 w-14 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function FeedSectionSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <FeedFiltersSkeleton />
      <Skeleton className="h-4 w-44" />
      <FeedGridSkeleton />
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="flex w-full flex-col">
      <section
        aria-label="Loading homepage"
        className="border-b border-[#0000ff]/12 bg-background px-4 pt-12 pb-12 sm:pt-16 sm:pb-16"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center">
          <Skeleton className="h-11 w-full max-w-2xl sm:h-16" />
          <Skeleton className="mt-3 h-10 w-3/4 max-w-xl sm:h-14" />
          <Skeleton className="mt-4 h-4 w-full max-w-lg" />
          <Skeleton className="mt-2 h-4 w-2/3 max-w-md" />

          <div className="mt-6 flex w-full max-w-xs flex-col items-stretch justify-center gap-2.5 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Skeleton className="h-10 w-full rounded-full sm:w-48" />
            <Skeleton className="h-10 w-full rounded-full sm:w-44" />
          </div>

          <div className="mt-10 grid w-full max-w-5xl gap-3.5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-3 rounded-2xl border border-[#0000ff]/14 bg-card/95 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="size-9 rounded-xl" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-5/6" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-8 pb-12 sm:pt-10 sm:pb-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <Skeleton className="h-8 w-32 rounded-lg" />
        </div>
        <FeedSectionSkeleton />
      </div>
    </div>
  );
}

export function ListingDetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="flex flex-col gap-5">
        <Skeleton className="aspect-[16/9] w-full rounded-xl" />
        <div className="grid grid-cols-3 gap-2.5 sm:max-w-md">
          <Skeleton className="aspect-[4/3] w-full rounded-lg" />
          <Skeleton className="aspect-[4/3] w-full rounded-lg" />
          <Skeleton className="aspect-[4/3] w-full rounded-lg" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function NewListingSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-32 rounded-full" />
          <Skeleton className="h-5 w-28 rounded-full" />
        </div>
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-80 w-full rounded-xl" />
    </div>
  );
}

export function MyListingsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-40" />
          <div className="flex gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-8 w-32 rounded-lg" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1].map((idx) => (
          <Card key={idx} className="gap-0 overflow-hidden py-0">
            <Skeleton className="aspect-[16/9] w-full rounded-none" />
            <CardContent className="flex flex-col gap-3 p-4">
              <div className="flex justify-between gap-2">
                <Skeleton className="h-5 w-28 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-8 w-full rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminQueueSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-44 rounded-full" />
        </div>
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <Skeleton key={idx} className="h-20 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-16 w-full rounded-lg sm:h-8 sm:max-w-md" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

export function EditListingSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-5 w-36" />
      <Skeleton className="h-9 w-52" />
      <Skeleton className="h-14 w-full rounded-xl" />
      <Skeleton className="h-80 w-full rounded-xl" />
    </div>
  );
}

export function AuthErrorSkeleton() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-6">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-8 w-28 rounded-lg" />
          <Skeleton className="h-8 w-36 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}
