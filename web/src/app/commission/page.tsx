"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { Alert, Button, Field, Input, Loading, Select, Textarea } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import type { CommissionCreated } from "@/lib/types";

const TYPES = [
  { value: "portrait", label: "Portrait of a person" },
  { value: "pet", label: "Pet portrait" },
  { value: "character", label: "Character or fan art" },
  { value: "illustration", label: "Illustration for a project" },
  { value: "other", label: "Something else" },
];

function CommissionForm() {
  const params = useSearchParams();
  const inspiredBy = params.get("inspiredBy");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<{ result: CommissionCreated; email: string } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const budget = text("budget");

    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      const result = await api.createCommission({
        clientName: text("clientName"),
        clientEmail: text("clientEmail"),
        commissionType: text("commissionType"),
        description: text("description"),
        budget: budget ? Number(budget) : null,
        deadline: text("deadline") || null,
        referenceUrl: text("referenceUrl") || null,
      });
      setCreated({ result, email: text("clientEmail") });
      window.scrollTo({ top: 0 });
    } catch (err) {
      const apiError = err as ApiError;
      setFieldErrors(apiError.fieldErrors ?? {});
      setError(
        Object.keys(apiError.fieldErrors ?? {}).length > 0
          ? "Some details need fixing. See the highlighted fields."
          : apiError.message,
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    const { result, email } = created;
    return (
      <div className="mx-auto max-w-2xl px-5 py-20">
        <h1 className="text-4xl font-extrabold tracking-tight">Request sent</h1>
        <p className="mt-4 font-body text-xl leading-relaxed">
          Thanks! I&apos;ll look at your request and reply with a price and timeline. Keep this tracking code to check
          progress:
        </p>
        <p className="mt-8 inline-block border-2 border-dashed border-ultra bg-sheet px-6 py-4 text-4xl font-extrabold tracking-wider text-ultra" data-testid="tracking-code">
          {result.trackingCode}
        </p>
        <p className="mt-4 text-graphite">You&apos;ll need it together with {email}.</p>
        <Link
          href={`/track?code=${encodeURIComponent(result.trackingCode)}&email=${encodeURIComponent(email)}`}
          className="mt-10 inline-block bg-ultra px-6 py-3 font-semibold text-white hover:bg-ultra-dark"
        >
          Check the status
        </Link>
      </div>
    );
  }

  const invalid = (name: string) => (fieldErrors[name] ? true : undefined);
  const describedBy = (name: string) => (fieldErrors[name] ? `${name}-error` : undefined);

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div>
        <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight">Commission a piece</h1>
        <p className="mt-6 max-w-md font-body text-xl leading-relaxed text-graphite">
          Tell me what you&apos;d like drawn. I reply to every request, usually within two days, with a price and a
          timeline. Nothing is charged until you agree.
        </p>
        {inspiredBy && (
          <p className="mt-6 max-w-md border-l-4 border-nonphoto pl-4 font-body text-lg">
            Inspired by <em>{inspiredBy}</em>. I&apos;ve noted it in your description.
          </p>
        )}
      </div>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6 bg-sheet p-6 sm:p-8">
        {error && <Alert>{error}</Alert>}

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Your name" htmlFor="clientName" error={fieldErrors.clientName}>
            <Input id="clientName" name="clientName" required maxLength={100} autoComplete="name" aria-invalid={invalid("clientName")} aria-describedby={describedBy("clientName")} />
          </Field>
          <Field label="Email" htmlFor="clientEmail" hint="For updates and tracking." error={fieldErrors.clientEmail}>
            <Input id="clientEmail" name="clientEmail" type="email" required autoComplete="email" aria-invalid={invalid("clientEmail")} aria-describedby={describedBy("clientEmail")} />
          </Field>
        </div>

        <Field label="What kind of piece?" htmlFor="commissionType" error={fieldErrors.commissionType}>
          <Select id="commissionType" name="commissionType" defaultValue="portrait" aria-invalid={invalid("commissionType")}>
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Describe what you'd like"
          htmlFor="description"
          hint="Subject, size, pencil or ink, colour or black and white. At least 20 characters."
          error={fieldErrors.description}
        >
          <Textarea
            id="description"
            name="description"
            rows={6}
            required
            minLength={20}
            maxLength={2000}
            defaultValue={inspiredBy ? `Something in the style of "${inspiredBy}". ` : ""}
            aria-invalid={invalid("description")}
            aria-describedby={describedBy("description")}
          />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Budget in ₹ (optional)" htmlFor="budget" error={fieldErrors.budget}>
            <Input id="budget" name="budget" type="number" min={1} step={100} inputMode="numeric" aria-invalid={invalid("budget")} aria-describedby={describedBy("budget")} />
          </Field>
          <Field label="Needed by (optional)" htmlFor="deadline" error={fieldErrors.deadline}>
            <Input id="deadline" name="deadline" type="date" aria-invalid={invalid("deadline")} aria-describedby={describedBy("deadline")} />
          </Field>
        </div>

        <Field
          label="Reference photo link (optional)"
          htmlFor="referenceUrl"
          hint="A Google Drive, Instagram or other link to a photo I should draw from."
          error={fieldErrors.referenceUrl}
        >
          <Input id="referenceUrl" name="referenceUrl" type="url" placeholder="https://" aria-invalid={invalid("referenceUrl")} aria-describedby={describedBy("referenceUrl")} />
        </Field>

        <Button type="submit" disabled={submitting} className="self-start">
          {submitting ? "Sending…" : "Send request"}
        </Button>
      </form>
    </div>
  );
}

export default function CommissionPage() {
  return (
    <Suspense fallback={<Loading />}>
      <CommissionForm />
    </Suspense>
  );
}
