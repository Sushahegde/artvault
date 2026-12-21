"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ArtworkGrid from "@/components/ArtworkGrid";
import { Alert, Loading } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import type { Artwork } from "@/lib/types";

export default function HomePage() {
  const [featured, setFeatured] = useState<Artwork[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listArtworks({ featured: true, size: 12 })
      .then((page) => setFeatured(page.items))
      .catch((e: ApiError) => setError(e.message));
  }, []);

  return (
    <>
      <section className="underdrawing border-b border-rule">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:pt-24">
          <h1 className="draw-in max-w-4xl text-[clamp(2.75rem,8vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
            Faces, animals and small moments, drawn by hand.
          </h1>
          <p className="mt-8 max-w-xl font-body text-xl leading-relaxed text-graphite">
            I&apos;m Susha, an engineer who sketches every day in pencil, ink and on a tablet. This is my gallery. If
            you&apos;d like something drawn for you, I take commissions.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/gallery" className="bg-ultra px-6 py-3 font-semibold text-white hover:bg-ultra-dark">
              Browse the gallery
            </Link>
            <Link href="/commission" className="border border-ink bg-sheet px-6 py-3 font-semibold hover:bg-ink hover:text-white">
              Request a commission
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-16" aria-labelledby="featured-heading">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="featured-heading" className="text-3xl font-bold tracking-tight">
            Featured work
          </h2>
          <Link href="/gallery" className="text-ultra underline-offset-4 hover:underline">
            See all sketches
          </Link>
        </div>
        {error && <Alert>{error}</Alert>}
        {!error && featured === null && <Loading label="Loading featured work…" />}
        {featured && featured.length === 0 && (
          <p className="text-graphite">Nothing featured yet. The full gallery has everything.</p>
        )}
        {featured && featured.length > 0 && <ArtworkGrid artworks={featured} />}
      </section>
    </>
  );
}
