"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { Alert, Button, Loading } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Artwork } from "@/lib/types";

export default function AdminArtworksPage() {
  const [artworks, setArtworks] = useState<Artwork[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = useCallback(() => {
    api
      .listArtworks({ size: 100 })
      .then((p) => setArtworks(p.items))
      .catch((e: ApiError) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function remove(artwork: Artwork) {
    if (!window.confirm(`Delete "${artwork.title}"? This removes it from the gallery and can't be undone.`)) return;
    setDeletingId(artwork.id);
    setError(null);
    try {
      await api.deleteArtwork(artwork.id);
      setNotice(`Deleted "${artwork.title}".`);
      setArtworks((list) => list?.filter((a) => a.id !== artwork.id) ?? null);
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AdminShell
      title="Artworks"
      actions={
        <Link href="/admin/artworks/new" className="bg-ultra px-5 py-2.5 font-semibold text-white hover:bg-ultra-dark">
          Upload artwork
        </Link>
      }
    >
      <div className="grid gap-4">
        {error && <Alert>{error}</Alert>}
        {notice && <Alert kind="success">{notice}</Alert>}
        {!error && !artworks && <Loading />}
        {artworks && artworks.length === 0 && (
          <p className="text-graphite">
            The gallery is empty. <Link href="/admin/artworks/new" className="text-ultra underline">Upload your first sketch</Link>
          </p>
        )}
        {artworks && artworks.length > 0 && (
          <ul className="divide-y divide-rule bg-sheet">
            {artworks.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-5 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.imageUrl} alt="" className="h-20 w-20 object-cover" />
                <div className="min-w-48 flex-1">
                  <p className="font-semibold">
                    {a.title} {a.featured && <span className="ml-2 bg-nonphoto/50 px-2 py-0.5 text-xs font-semibold">Featured</span>}
                  </p>
                  <p className="text-sm text-graphite">
                    {[a.medium, a.tags.join(", "), formatDate(a.createdAt)].filter(Boolean).join(", ")}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Link href={`/artworks/${a.id}`} className="px-3 py-2 text-sm text-graphite hover:text-ink">
                    View
                  </Link>
                  <Link href={`/admin/artworks/${a.id}/edit`} className="border border-rule px-4 py-2 text-sm font-semibold hover:border-ink">
                    Edit
                  </Link>
                  <Button variant="danger" className="px-4 py-2 text-sm" disabled={deletingId === a.id} onClick={() => remove(a)}>
                    {deletingId === a.id ? "Deleting…" : "Delete"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminShell>
  );
}
