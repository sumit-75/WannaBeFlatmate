import Link from "next/link";
import { buildFeedUrl, type FeedFilters } from "@/lib/validations/feed";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface FeedPaginationProps {
  filters: FeedFilters;
  currentPage: number;
  totalPages: number;
}

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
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
      <PaginationContent>
        <PaginationItem>
          {currentPage > 1 ? (
            <PaginationPrevious
              href={buildFeedUrl(filters, { page: currentPage - 1 })}
            />
          ) : (
            <PaginationPrevious
              aria-disabled="true"
              className="pointer-events-none opacity-40"
              href={buildFeedUrl(filters, { page: 1 })}
            />
          )}
        </PaginationItem>

        {pageItems.map((item, idx) =>
          item === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${idx}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <Button
                asChild
                variant={item === currentPage ? "outline" : "ghost"}
                size="icon"
              >
                <Link
                  href={buildFeedUrl(filters, { page: item })}
                  aria-current={item === currentPage ? "page" : undefined}
                >
                  {item}
                </Link>
              </Button>
            </PaginationItem>
          )
        )}

        <PaginationItem>
          {currentPage < totalPages ? (
            <PaginationNext
              href={buildFeedUrl(filters, { page: currentPage + 1 })}
            />
          ) : (
            <PaginationNext
              aria-disabled="true"
              className="pointer-events-none opacity-40"
              href={buildFeedUrl(filters, { page: totalPages })}
            />
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
