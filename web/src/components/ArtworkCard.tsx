import Link from "next/link";
import type { Artwork } from "@/lib/types";

export default function ArtworkCard({ artwork }: { artwork: Artwork }) {
  return (
    <Link href={`/artworks/${artwork.id}`} className="group mb-8 block break-inside-avoid">
      <figure>
        <div className="overflow-hidden bg-sheet p-2 shadow-[0_1px_0_var(--color-rule),0_12px_24px_-18px_rgb(28_35_64/0.45)]">
          {/* Plain <img>: images come from Cloudinary or the API, and next/image would need each host configured. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={artwork.imageUrl}
            alt={artwork.description ? `${artwork.title}: ${artwork.description}` : artwork.title}
            loading="lazy"
            className="w-full transition-transform duration-500 group-hover:scale-[1.015]"
          />
        </div>
        <figcaption className="mt-3 flex items-baseline justify-between gap-3">
          <span className="font-semibold group-hover:text-ultra">{artwork.title}</span>
          {artwork.medium && <span className="shrink-0 text-sm text-graphite">{artwork.medium}</span>}
        </figcaption>
      </figure>
    </Link>
  );
}
