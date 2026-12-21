"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import StatusBadge from "@/components/StatusBadge";
import { Alert, Button, Field, Input, Loading, Select, Textarea } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatRupees, NEXT_STATUSES, STATUS_LABELS } from "@/lib/format";
import type { CommissionAdmin, CommissionStatus } from "@/lib/types";

const FILTERS: (CommissionStatus | "")[] = ["", "REQUESTED", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "DELIVERED", "DECLINED"];

function Commissions() {
  const router = useRouter();
  const params = useSearchParams();
  const filter = (params.get("status") ?? "") as CommissionStatus | "";

  const [items, setItems] = useState<CommissionAdmin[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    api
      .listCommissions({ status: filter })
      .then((p) => setItems(p.items))
      .catch((e: ApiError) => setError(e.message));
  }, [filter]);

  useEffect(() => {
    setItems(null);
    load();
  }, [load]);

  const selected = items?.find((c) => c.id === selectedId) ?? null;

  function onUpdated(updated: CommissionAdmin) {
    setItems((list) => list?.map((c) => (c.id === updated.id ? updated : c)) ?? null);
  }

  return (
    <AdminShell title="Commissions">
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {FILTERS.map((s) => (
          <button
            key={s || "all"}
            type="button"
            aria-pressed={s === filter}
            onClick={() => {
              setSelectedId(null);
              router.push(s ? `/admin/commissions?status=${s}` : "/admin/commissions");
            }}
            className={`border px-3.5 py-1.5 text-sm ${s === filter ? "border-ink bg-ink text-white" : "border-rule bg-sheet text-graphite hover:border-ink hover:text-ink"}`}
          >
            {s ? STATUS_LABELS[s] : "All"}
          </button>
        ))}
      </div>

      {error && <Alert>{error}</Alert>}
      {!error && !items && <Loading />}
      {items && items.length === 0 && <p className="text-graphite">No commissions here yet.</p>}

      {items && items.length > 0 && (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <ul className="divide-y divide-rule self-start bg-sheet" aria-label="Commission requests">
            {items.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  aria-current={c.id === selectedId ? "true" : undefined}
                  className={`w-full p-4 text-left hover:bg-white ${c.id === selectedId ? "bg-white shadow-[inset_4px_0_0_var(--color-ultra)]" : ""}`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="font-semibold">{c.clientName}</span>
                    <StatusBadge status={c.status} />
                  </span>
                  <span className="mt-1 block text-sm text-graphite">
                    {c.trackingCode}, {c.commissionType}, {formatDate(c.createdAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {selected ? (
            <CommissionDetail key={selected.id} commission={selected} onUpdated={onUpdated} />
          ) : (
            <p className="self-start bg-sheet p-6 text-graphite">Select a request to see the details and reply.</p>
          )}
        </div>
      )}
    </AdminShell>
  );
}

function CommissionDetail({ commission: c, onUpdated }: { commission: CommissionAdmin; onUpdated: (c: CommissionAdmin) => void }) {
  const options = NEXT_STATUSES[c.status];
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const price = String(data.get("quotedPrice") ?? "").trim();
    const status = String(data.get("status")) as CommissionStatus;
    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateCommissionStatus(c.id, {
        status,
        quotedPrice: price ? Number(price) : null,
        artistNote: String(data.get("artistNote") ?? ""),
      });
      setSaved(`Saved. The client now sees “${STATUS_LABELS[updated.status]}”.`);
      onUpdated(updated);
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="bg-sheet p-6 sm:p-8" aria-labelledby="commission-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="commission-heading" className="text-2xl font-bold">
          {c.clientName}
        </h2>
        <StatusBadge status={c.status} />
      </div>
      <p className="mt-1 text-graphite">
        <a href={`mailto:${c.clientEmail}`} className="text-ultra underline">
          {c.clientEmail}
        </a>
      </p>

      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
        <dt className="text-graphite">Tracking code</dt>
        <dd className="font-semibold">{c.trackingCode}</dd>
        <dt className="text-graphite">Type</dt>
        <dd>{c.commissionType}</dd>
        <dt className="text-graphite">Budget</dt>
        <dd>{c.budget ? formatRupees(c.budget) : "Not given"}</dd>
        <dt className="text-graphite">Needed by</dt>
        <dd>{c.deadline ? formatDate(c.deadline) : "No deadline"}</dd>
        <dt className="text-graphite">Received</dt>
        <dd>{formatDate(c.createdAt)}</dd>
        {c.referenceUrl && (
          <>
            <dt className="text-graphite">Reference</dt>
            <dd>
              <a href={c.referenceUrl} target="_blank" rel="noopener noreferrer" className="break-all text-ultra underline">
                {c.referenceUrl}
              </a>
            </dd>
          </>
        )}
      </dl>

      <p className="mt-6 whitespace-pre-line font-body text-lg leading-relaxed">{c.description}</p>

      <div className="mt-8 border-t border-rule pt-6">
        {options.length === 0 ? (
          <p className="text-graphite">
            This commission is {STATUS_LABELS[c.status].toLowerCase()} and can&apos;t be changed.
            {c.quotedPrice !== null && <> Final price {formatRupees(c.quotedPrice)}.</>}
          </p>
        ) : (
          <form key={c.status} onSubmit={onSubmit} className="grid gap-5">
            <h3 className="text-lg font-bold">Update the client</h3>
            {error && <Alert>{error}</Alert>}
            {saved && <Alert kind="success">{saved}</Alert>}
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Move to" htmlFor="status">
                <Select id="status" name="status" defaultValue={options[0]}>
                  {options.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Price in ₹" htmlFor="quotedPrice" hint="Shown to the client.">
                <Input id="quotedPrice" name="quotedPrice" type="number" min={0} step={100} defaultValue={c.quotedPrice ?? ""} />
              </Field>
            </div>
            <Field label="Note to the client" htmlFor="artistNote" hint="Shown on their tracking page.">
              <Textarea id="artistNote" name="artistNote" rows={3} maxLength={1000} defaultValue={c.artistNote ?? ""} />
            </Field>
            <Button type="submit" disabled={saving} className="self-start">
              {saving ? "Saving…" : "Save update"}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}

export default function AdminCommissionsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Commissions />
    </Suspense>
  );
}
