export type PaginationItem = number | null;

interface PaginationOptions {
  current: number;
  total: number;
  maxPages: number;
}

function range(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

function toItems(pages: number[]): PaginationItem[] {
  const items: PaginationItem[] = [];

  pages.forEach((page, index) => {
    const previousPage = pages[index - 1];

    if (previousPage !== undefined) {
      const gap = page - previousPage;
      if (gap === 2) {
        items.push(previousPage + 1);
      } else if (gap > 2) {
        items.push(null);
      }
    }

    items.push(page);
  });

  return items;
}

/**
 * Returns 1-based page numbers with null placeholders for ellipses.
 * Keeps up to `maxPages` page numbers visible, shifting the window near the edges.
 */
export function getPagination({
  current,
  total,
  maxPages,
}: PaginationOptions): PaginationItem[] {
  if (total <= 0) return [];

  const activePage = Math.min(Math.max(Math.floor(current), 1), total);
  const pageLimit = Math.min(total, Math.max(3, Math.floor(maxPages)));

  if (total <= pageLimit) {
    return range(1, total);
  }

  const middlePages = Math.max(1, pageLimit - 2);
  const edgeThreshold = middlePages + 1;
  let pages: number[];

  if (activePage <= edgeThreshold) {
    pages = [...range(1, pageLimit - 1), total];
  } else if (activePage > total - edgeThreshold) {
    pages = [1, ...range(total - pageLimit + 2, total)];
  } else {
    const windowStart = activePage - Math.floor(middlePages / 2);
    pages = [1, ...range(windowStart, windowStart + middlePages - 1), total];
  }

  return toItems(pages);
}
