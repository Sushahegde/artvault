import type { Artwork } from "@/lib/types";
import ArtworkCard from "./ArtworkCard";

/** Masonry layout with CSS columns, so portrait and landscape sketches keep their real proportions. */
export default function ArtworkGrid({ artworks }: { artworks: Artwork[] }) {
  return (
    <div className="columns-1 gap-8 sm:columns-2 lg:columns-3">
      {artworks.map((a) => (
        <ArtworkCard key={a.id} artwork={a} />
      ))}
    </div>
  );
}
