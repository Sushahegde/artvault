"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { Alert, Button, Field, Input, Loading } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { saveToken } from "@/lib/auth";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setLoading(true);
    setError(null);
    try {
      const res = await api.login(String(data.get("email")), String(data.get("password")));
      saveToken(res.accessToken, res.expiresAt);
      const next = params.get("next");
      router.replace(next && next.startsWith("/admin") ? next : "/admin");
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.status === 401 || apiError.status === 400 ? "Wrong email or password." : apiError.message);
      setLoading(false);
    }
  }

  return (
    <div className="underdrawing flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm bg-sheet p-8 shadow-[0_24px_48px_-32px_rgb(28_35_64/0.6)]">
        <Link href="/" className="text-2xl font-extrabold">
          ArtVault
        </Link>
        <h1 className="mt-6 text-xl font-bold">Artist login</h1>
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-5">
          {error && <Alert>{error}</Alert>}
          <Field label="Email" htmlFor="email">
            <Input id="email" name="email" type="email" required autoComplete="username" />
          </Field>
          <Field label="Password" htmlFor="password">
            <Input id="password" name="password" type="password" required autoComplete="current-password" />
          </Field>
          <Button type="submit" disabled={loading}>
            {loading ? "Logging in…" : "Log in"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LoginForm />
    </Suspense>
  );
}
