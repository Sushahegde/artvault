"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/gallery", label: "Gallery" },
  { href: "/commission", label: "Commission a piece" },
  { href: "/track", label: "Track a commission" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null; // the admin area has its own navigation

  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-3 px-5 py-5">
        <Link href="/" className="text-2xl font-extrabold tracking-tight">
          ArtVault
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
            {LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "text-ink underline decoration-nonphoto decoration-4 underline-offset-[6px]"
                        : "text-graphite hover:text-ink"
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
