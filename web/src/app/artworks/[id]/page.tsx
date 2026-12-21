"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert, Loading } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Artwork } from "@/lib/types";

export default function ArtworkPage() {
  const { id } = useParams<{ id: string }>();
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    api.getArtwork(id).then(setArtwork).catch(setError);
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <Alert>{error.status === 404 ? "This sketch doesn't exist or was removed." : error.message}</Alert>
        <Link href="/gallery" className="mt-6 inline-block text-ultra underline">
          Back to the gallery
        </Link>
      </div>
    );
  }
  if (!artwork) return <Loading label="Loading sketch…" />;

  return (
    <article className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="bg-sheet p-3 shadow-[0_1px_0_var(--color-rule),0_24px_40px_-28px_rgb(28_35_64/0.5)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={artwork.imageUrl} alt={artwork.description ?? artwork.title} className="w-full" />
      </div>

      <div className="lg:pt-4">
        <Link href="/gallery" className="text-sm text-graphite hover:text-ink">
          Gallery
        </Link>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{artwork.title}</h1>

        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
          {artwork.medium && (
            <>
              <dt className="text-graphite">Medium</dt>
              <dd>{artwork.medium}</dd>
            </>
          )}
          <dt className="text-graphite">Added</dt>
          <dd>{formatDate(artwork.createdAt)}</dd>
        </dl>

        {artwork.description && (
          <p className="mt-8 max-w-prose font-body text-xl leading-relaxed">{artwork.description}</p>
        )}

        {artwork.tags.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
            {artwork.tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={`/gallery?tag=${encodeURIComponent(tag)}`}
                  className="border border-rule bg-sheet px-3 py-1 text-sm text-graphite hover:border-ink hover:text-ink"
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-12 border-t border-rule pt-8">
          <p className="font-body text-lg">Want something in this style?</p>
          <Link
            href={`/commission?inspiredBy=${encodeURIComponent(artwork.title)}`}
            className="mt-4 inline-block bg-ultra px-6 py-3 font-semibold text-white hover:bg-ultra-dark"
          >
            Request a commission like this
          </Link>
        </div>
      </div>
    </article>
  );
}
