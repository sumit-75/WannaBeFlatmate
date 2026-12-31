"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { buildFeedUrl, type FeedFilters } from "@/lib/validations/feed";
import { FeedTransitionLink } from "@/components/feed-transition";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";

interface FeedPaginationProps {
  filters: FeedFilters;
  currentPage: number;
  totalPages: number;
}

function getPageNumbers(
  current: number,
  total: number
): Array<number | "ellipsis"> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function FeedPagination({
  filters,
  currentPage,
  totalPages,
}: FeedPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pageItems = getPageNumbers(currentPage, totalPages);

  return (
    <Pagination className="pt-2">
      <PaginationContent className="flex-wrap justify-center gap-0.5 sm:gap-1">
        <PaginationItem>
          {currentPage > 1 ? (
            <Button
              asChild
              variant="ghost"
              size="default"
              className="size-7 px-0 sm:h-8 sm:w-auto sm:px-2.5 sm:pl-1.5!"
            >
              <FeedTransitionLink
                href={buildFeedUrl(filters, { page: currentPage - 1 })}
                aria-label="Go to previous page"
              >
                <ChevronLeftIcon data-icon="inline-start" aria-hidden="true" />
                <span className="hidden sm:block">Previous</span>
              </FeedTransitionLink>
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="default"
              disabled
              className="size-7 px-0 opacity-40 sm:h-8 sm:w-auto sm:px-2.5 sm:pl-1.5!"
              aria-label="Go to previous page"
            >
              <ChevronLeftIcon data-icon="inline-start" aria-hidden="true" />
              <span className="hidden sm:block">Previous</span>
            </Button>
          )}
        </PaginationItem>

        {pageItems.map((item, idx) =>
          item === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${idx}`}>
              <PaginationEllipsis className="size-6 sm:size-8" />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <Button
                asChild
                variant={item === currentPage ? "outline" : "ghost"}
                size="icon"
                className="size-7 text-xs sm:size-8 sm:text-sm"
              >
                <FeedTransitionLink
                  href={buildFeedUrl(filters, { page: item })}
                  aria-current={item === currentPage ? "page" : undefined}
                >
                  {item}
                </FeedTransitionLink>
              </Button>
            </PaginationItem>
          )
        )}

        <PaginationItem>
          {currentPage < totalPages ? (
            <Button
              asChild
              variant="ghost"
              size="default"
              className="size-7 px-0 sm:h-8 sm:w-auto sm:px-2.5 sm:pr-1.5!"
            >
              <FeedTransitionLink
                href={buildFeedUrl(filters, { page: currentPage + 1 })}
                aria-label="Go to next page"
              >
                <span className="hidden sm:block">Next</span>
                <ChevronRightIcon data-icon="inline-end" aria-hidden="true" />
              </FeedTransitionLink>
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="default"
              disabled
              className="size-7 px-0 opacity-40 sm:h-8 sm:w-auto sm:px-2.5 sm:pr-1.5!"
              aria-label="Go to next page"
            >
              <span className="hidden sm:block">Next</span>
              <ChevronRightIcon data-icon="inline-end" aria-hidden="true" />
            </Button>
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
