import { useState, type ReactNode, type TdHTMLAttributes, type ThHTMLAttributes } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { PAGE_SIZES, usePaged, type Paged } from "@/hooks/use-paged";
import { cn } from "@/lib/utils";

/**
 * Dashboard table, styled from the dashboard palette (--pc-*), so it follows the
 * dashboard's own light/dark theme. Scrolls sideways on small screens.
 */
export function DataTable({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

/** The header row. Pass <Th> cells. */
export function THead({ children }: { children: ReactNode }) {
  return (
    <thead>
      <tr className="bg-[var(--pc-hover,var(--muted))] text-left text-[var(--pc-text,var(--foreground))]">
        {children}
      </tr>
    </thead>
  );
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return <th className={cn("px-4 py-2.5 font-medium whitespace-nowrap", className)} {...props} />;
}

export function Tr({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <tr
      className={cn("border-t border-[var(--pc-border-soft,var(--border))] align-top", className)}
    >
      {children}
    </tr>
  );
}

export function Td({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn("px-4 py-3", className)} {...props} />;
}

/** Right-aligned cell for row buttons. */
export function ActionsTd({ children }: { children: ReactNode }) {
  return (
    <td className="px-4 py-3">
      <div className="flex flex-wrap items-center justify-end gap-2">{children}</div>
    </td>
  );
}

/** Page numbers to show: always first and last, the current page and its neighbours. */
function pageNumbers(page: number, count: number): (number | "…")[] {
  const keep = new Set([1, count, page - 1, page, page + 1].filter((n) => n >= 1 && n <= count));
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

const PAGE_BTN =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-[var(--pc-border,var(--border))] px-2 text-sm transition-colors hover:border-[#1677ff] hover:text-[#1677ff] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--pc-border,var(--border))] disabled:hover:text-inherit";

/** Footer under a table: "Showing 1–10 of 42", rows per page, and page buttons. */
export function TablePagination({
  paged,
  label = "items",
}: {
  paged: Paged<unknown>;
  label?: string;
}) {
  const { page, pageCount, pageSize, total, from, to, setPage, setPageSize } = paged;
  if (total === 0) return null;
  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 px-1 py-3 text-sm text-[var(--pc-text-2,var(--muted-foreground))]"
    >
      <span>
        Showing <span className="font-medium tabular-nums">{from}</span>–
        <span className="font-medium tabular-nums">{to}</span> of{" "}
        <span className="font-medium tabular-nums">{total}</span> {label}
      </span>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">
          Rows
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="h-8 rounded-md border border-[var(--pc-border,var(--border))] bg-transparent px-2 text-sm text-[var(--pc-text,var(--foreground))]"
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        {pageCount > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              className={PAGE_BTN}
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {pageNumbers(page, pageCount).map((n, i) =>
              n === "…" ? (
                <span key={`gap-${i}`} className="px-1">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  aria-current={n === page ? "page" : undefined}
                  className={cn(
                    PAGE_BTN,
                    n === page && "border-[#1677ff] font-semibold text-[#1677ff]",
                  )}
                >
                  {n}
                </button>
              ),
            )}
            <button
              type="button"
              className={PAGE_BTN}
              disabled={page === pageCount}
              onClick={() => setPage(page + 1)}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

/**
 * A table body with an optional search box above and a pager below. Pass `matches` to
 * enable search; `children` renders the rows of the current page.
 */
export function PagedRows<T>({
  items,
  label,
  searchPlaceholder = "Search",
  matches,
  children,
}: {
  items: T[];
  label: string;
  searchPlaceholder?: string;
  /** Whether an item matches the lower-cased search text. */
  matches?: (item: T, q: string) => boolean;
  children: (rows: T[]) => ReactNode;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = q && matches ? items.filter((item) => matches(item, q)) : items;
  const paged = usePaged(filtered);
  return (
    <>
      {matches && (
        <div className="border-b border-[var(--pc-border-soft,var(--border))] px-6 py-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pc-text-3,var(--muted-foreground))]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-9 w-full rounded-md border border-[var(--pc-border,var(--border))] bg-transparent pr-3 pl-9 text-sm outline-none focus:border-[#1677ff]"
            />
          </div>
        </div>
      )}
      {filtered.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-[var(--pc-text-3,var(--muted-foreground))]">
          Nothing matches “{query.trim()}”.
        </p>
      ) : (
        children(paged.pageItems)
      )}
      <div className="border-t border-[var(--pc-border-soft,var(--border))] px-5">
        <TablePagination paged={paged} label={label} />
      </div>
    </>
  );
}
