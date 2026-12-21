"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import ArtworkGrid from "@/components/ArtworkGrid";
import { Alert, Button, Loading } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import type { Artwork } from "@/lib/types";

const PAGE_SIZE = 12;

function Gallery() {
  const router = useRouter();
  const params = useSearchParams();
  const activeTag = params.get("tag") ?? "";

  const [tags, setTags] = useState<string[]>([]);
  const [artworks, setArtworks] = useState<Artwork[] | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listTags().then(setTags).catch(() => setTags([]));
  }, []);

  // Reload from page 0 whenever the tag filter changes.
  useEffect(() => {
    setArtworks(null);
    setError(null);
    api
      .listArtworks({ tag: activeTag, page: 0, size: PAGE_SIZE })
      .then((p) => {
        setArtworks(p.items);
        setPage(0);
        setTotalPages(p.totalPages);
        setTotalItems(p.totalItems);
      })
      .catch((e: ApiError) => setError(e.message));
  }, [activeTag]);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const next = await api.listArtworks({ tag: activeTag, page: page + 1, size: PAGE_SIZE });
      setArtworks((current) => [...(current ?? []), ...next.items]);
      setPage(next.page);
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setLoadingMore(false);
    }
  }

  function selectTag(tag: string) {
    router.push(tag ? `/gallery?tag=${encodeURIComponent(tag)}` : "/gallery", { scroll: false });
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-5xl font-extrabold tracking-tight">Gallery</h1>
      <p className="mt-3 text-graphite">
        {artworks === null ? " " : `${totalItems} ${totalItems === 1 ? "sketch" : "sketches"}${activeTag ? ` tagged “${activeTag}”` : ""}`}
      </p>

      {tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
          {["", ...tags].map((tag) => {
            const active = tag === activeTag;
            return (
              <button
                key={tag || "all"}
                type="button"
                onClick={() => selectTag(tag)}
                aria-pressed={active}
                className={`border px-3.5 py-1.5 text-sm transition-colors ${
                  active ? "border-ink bg-ink text-white" : "border-rule bg-sheet text-graphite hover:border-ink hover:text-ink"
                }`}
              >
                {tag || "All"}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-12">
        {error && <Alert>{error}</Alert>}
        {!error && artworks === null && <Loading label="Loading sketches…" />}
        {artworks && artworks.length === 0 && (
          <p className="text-graphite">
            No sketches with this tag yet. <Link href="/gallery" className="text-ultra underline">Show all sketches</Link>
          </p>
        )}
        {artworks && artworks.length > 0 && <ArtworkGrid artworks={artworks} />}
        {artworks && page + 1 < totalPages && (
          <div className="mt-6 text-center">
            <Button variant="quiet" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? "Loading…" : "Show more sketches"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GalleryPage() {
  // useSearchParams needs a Suspense boundary in the App Router.
  return (
    <Suspense fallback={<Loading />}>
      <Gallery />
    </Suspense>
  );
}
