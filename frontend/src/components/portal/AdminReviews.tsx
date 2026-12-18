import { useEffect, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Loader2, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ActionsTd, DataTable, Td, Th, THead, Tr } from "@/components/portal/DataTable";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { apiClient, type ApiReview } from "@/lib/api-client";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { timeAgo } from "@/lib/time-ago";

const PAGE_SIZE = 20;

/** Every review on the platform, newest first, with removal for spam or abuse. */
export function AdminReviews() {
  const queryClient = useQueryClient();
  const { getById } = usePlacesCatalog();
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  const [deleting, setDeleting] = useState<ApiReview | null>(null);
  const page = cursors.length - 1;

  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => setCursors([undefined]), [q]);

  const reviews = useQuery({
    queryKey: ["admin-reviews", q, cursors[page]],
    queryFn: () => apiClient.getAdminReviews({ q, limit: PAGE_SIZE, cursor: cursors[page] }),
    placeholderData: keepPreviousData,
  });
  const remove = useMutation({
    mutationFn: (r: ApiReview) => apiClient.deleteReview(r.id),
    onSuccess: () => {
      toast.success("Review removed and the place's rating updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
      void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Couldn't remove the review"),
    onSettled: () => setDeleting(null),
  });

  const rows = reviews.data?.reviews ?? [];
  const next = reviews.data?.nextCursor ?? null;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--pc-border-soft)] px-6 py-4">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pc-text-3)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by author, text or place id"
            aria-label="Search reviews"
            className="h-9 w-full rounded-md border border-[var(--pc-border)] bg-[var(--pc-surface)] pr-3 pl-9 text-sm outline-none focus:border-[#1677ff]"
          />
        </div>
        {reviews.isFetching && <Loader2 className="h-4 w-4 animate-spin text-[var(--pc-text-3)]" />}
      </div>

      {reviews.isLoading ? (
        <p className="px-6 py-12 text-center text-sm text-[var(--pc-text-3)]">Loading reviews…</p>
      ) : reviews.isError ? (
        <p className="px-6 py-12 text-center text-sm text-destructive">Couldn't load reviews.</p>
      ) : rows.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-[var(--pc-text-3)]">No reviews found.</p>
      ) : (
        <DataTable>
          <THead>
            <Th>Place</Th>
            <Th>Rating</Th>
            <Th>Review</Th>
            <Th className="hidden md:table-cell">Author</Th>
            <Th className="hidden md:table-cell">Posted</Th>
            <Th className="text-right">
              <span className="sr-only">Actions</span>
            </Th>
          </THead>
          <tbody>
            {rows.map((r) => (
              <Tr key={r.id}>
                <Td className="whitespace-nowrap">
                  <Link
                    to="/places/$id"
                    params={{ id: r.placeId }}
                    className="font-medium hover:underline"
                  >
                    {getById(r.placeId)?.name ?? r.placeId}
                  </Link>
                </Td>
                <Td className="whitespace-nowrap">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-[#f5a623] text-[#f5a623]" aria-hidden />
                    {r.rating}
                  </span>
                </Td>
                <Td className="max-w-md text-[var(--pc-text-2)]">
                  <span className="line-clamp-3">{r.text}</span>
                </Td>
                <Td className="hidden md:table-cell">{r.author}</Td>
                <Td className="hidden whitespace-nowrap text-[var(--pc-text-3)] md:table-cell">
                  {timeAgo(r.createdAt)}
                </Td>
                <ActionsTd>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeleting(r)}
                    aria-label={`Remove review by ${r.author}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </ActionsTd>
              </Tr>
            ))}
          </tbody>
        </DataTable>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-[var(--pc-border-soft)] px-6 py-3 text-sm text-[var(--pc-text-2)]">
        <span>Page {page + 1}</span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0 || reviews.isFetching}
            onClick={() => setCursors((c) => c.slice(0, -1))}
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!next || reviews.isFetching}
            onClick={() => next && setCursors((c) => [...c, next])}
          >
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this review?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleting?.text.slice(0, 140)}
              {(deleting?.text.length ?? 0) > 140 ? "…" : ""}” by {deleting?.author}. It's taken out
              of the place's rating. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (deleting) remove.mutate(deleting);
              }}
              disabled={remove.isPending}
              className="bg-[#c63a28] text-white hover:bg-[#d9533f]"
            >
              {remove.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Remove review
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
