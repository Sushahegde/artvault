"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { clearToken, isLoggedIn } from "@/lib/auth";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/artworks", label: "Artworks" },
  { href: "/admin/commissions", label: "Commissions" },
];

/** Wraps every admin page: redirects to login without a valid token, and shows the admin navigation. */
export default function AdminShell({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
    } else {
      setReady(true);
    }
  }, [router, pathname]);

  function logOut() {
    clearToken();
    router.replace("/admin/login");
  }

  if (!ready) return null;

  return (
    <div className="min-h-screen bg-paper">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <Link href="/" className="text-xl font-extrabold">
              ArtVault <span className="font-normal text-nonphoto">studio</span>
            </Link>
            <nav aria-label="Admin">
              <ul className="flex gap-5 text-[15px]">
                {NAV.map((item) => {
                  const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={active ? "underline decoration-nonphoto decoration-2 underline-offset-[6px]" : "text-white/75 hover:text-white"}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
          <button type="button" onClick={logOut} className="text-sm text-white/75 hover:text-white">
            Log out
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-extrabold tracking-tight">{title}</h1>
          {actions}
        </div>
        {children}
      </div>
    </div>
  );
}
