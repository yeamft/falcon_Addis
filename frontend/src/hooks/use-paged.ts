import { useState } from "react";

export const PAGE_SIZES = [10, 20, 50] as const;

/**
 * Splits an already-loaded list into pages. The page is clamped when the list shrinks
 * (e.g. after a delete or a new search), so it never points past the end.
 */
export function usePaged<T>(items: T[], initialSize: number = PAGE_SIZES[0]) {
  const [rawPage, setPage] = useState(1);
  const [pageSize, setSize] = useState(initialSize);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(rawPage, pageCount);
  const start = (page - 1) * pageSize;
  return {
    pageItems: items.slice(start, start + pageSize),
    page,
    pageCount,
    pageSize,
    total: items.length,
    from: items.length ? start + 1 : 0,
    to: Math.min(start + pageSize, items.length),
    setPage,
    setPageSize: (size: number) => {
      setSize(size);
      setPage(1);
    },
  };
}

export type Paged<T> = ReturnType<typeof usePaged<T>>;
