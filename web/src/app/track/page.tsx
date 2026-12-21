"use client";

import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import StatusTimeline from "@/components/StatusTimeline";
import { Alert, Button, Field, Input, Loading } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatRupees } from "@/lib/format";
import type { CommissionTracking } from "@/lib/types";

function Tracker() {
  const params = useSearchParams();
  const [code, setCode] = useState(params.get("code") ?? "");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [result, setResult] = useState<CommissionTracking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const lookUp = useCallback(async (c: string, e: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      setResult(await api.trackCommission(c.trim(), e.trim()));
    } catch (err) {
      const apiError = err as ApiError;
      setError(
        apiError.status === 404
          ? "No commission matches that code and email. Check both and try again."
          : apiError.message,
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Coming from the confirmation page with ?code=&email=: look it up straight away.
  useEffect(() => {
    const c = params.get("code");
    const e = params.get("email");
    if (c && e) lookUp(c, e);
  }, [params, lookUp]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim() || !email.trim()) {
      setError("Enter both your tracking code and your email.");
      return;
    }
    lookUp(code, email);
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-5xl font-extrabold tracking-tight">Track a commission</h1>
      <p className="mt-4 font-body text-xl text-graphite">Use the code you got after sending your request.</p>

      <form onSubmit={onSubmit} noValidate className="mt-10 grid gap-5 bg-sheet p-6 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
        <Field label="Tracking code" htmlFor="code">
          <Input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="AV-7K2Q9X" autoCapitalize="characters" className="uppercase" />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </Field>
        <Button type="submit" disabled={loading}>
          {loading ? "Checking…" : "Check status"}
        </Button>
      </form>

      <div className="mt-10" aria-live="polite">
        {error && <Alert>{error}</Alert>}
        {result && (
          <section className="bg-sheet p-6 sm:p-8" aria-labelledby="result-heading">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id="result-heading" className="text-2xl font-bold">
                {result.trackingCode}
              </h2>
              <StatusBadge status={result.status} />
            </div>
            <p className="mt-1 text-graphite">
              {result.commissionType}, requested {formatDate(result.createdAt)}. Last updated {formatDate(result.updatedAt)}.
            </p>

            <div className="mt-8">
              <StatusTimeline status={result.status} />
            </div>

            {(result.quotedPrice !== null || result.artistNote) && (
              <div className="mt-8 border-t border-rule pt-6">
                {result.quotedPrice !== null && (
                  <p className="text-lg">
                    Price: <strong>{formatRupees(result.quotedPrice)}</strong>
                  </p>
                )}
                {result.artistNote && (
                  <blockquote className="mt-4 border-l-4 border-nonphoto pl-4 font-body text-xl italic leading-relaxed">
                    {result.artistNote}
                  </blockquote>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Tracker />
    </Suspense>
  );
}
