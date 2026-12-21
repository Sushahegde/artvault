"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { Alert, Loading } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { STATUS_LABELS } from "@/lib/format";
import type { AdminStats, CommissionStatus } from "@/lib/types";

const ORDER: CommissionStatus[] = ["REQUESTED", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "DELIVERED", "DECLINED"];

export default function DashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.stats().then(setStats).catch((e: ApiError) => setError(e.message));
  }, []);

  const waiting = stats?.commissionsByStatus.REQUESTED ?? 0;

  return (
    <AdminShell
      title="Dashboard"
      actions={
        <Link href="/admin/artworks/new" className="bg-ultra px-5 py-2.5 font-semibold text-white hover:bg-ultra-dark">
          Upload artwork
        </Link>
      }
    >
      {error && <Alert>{error}</Alert>}
      {!error && !stats && <Loading />}
      {stats && (
        <div className="grid gap-8">
          {waiting > 0 && (
            <Link href="/admin/commissions?status=REQUESTED" className="block border-l-4 border-ultra bg-sheet px-6 py-5 text-lg hover:bg-white">
              <strong>
                {waiting} new commission {waiting === 1 ? "request is" : "requests are"} waiting for a reply.
              </strong>{" "}
              <span className="text-ultra underline">Review requests</span>
            </Link>
          )}

          <div className="grid gap-6 sm:grid-cols-3">
            <Stat label="Artworks in the gallery" value={stats.artworks} href="/admin/artworks" />
            <Stat label="Featured on the home page" value={stats.featuredArtworks} href="/admin/artworks" />
            <Stat label="Commission requests" value={stats.commissions} href="/admin/commissions" />
          </div>

          <section className="bg-sheet p-6">
            <h2 className="text-lg font-bold">Commissions by status</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
              {ORDER.map((status) => (
                <li key={status}>
                  <Link href={`/admin/commissions?status=${status}`} className="flex justify-between border-b border-rule pb-2 hover:text-ultra">
                    <span>{STATUS_LABELS[status]}</span>
                    <span className="font-bold tabular-nums">{stats.commissionsByStatus[status] ?? 0}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </AdminShell>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="block bg-sheet p-6 hover:bg-white">
      <p className="text-5xl font-extrabold tabular-nums tracking-tight">{value}</p>
      <p className="mt-2 text-graphite">{label}</p>
    </Link>
  );
}
