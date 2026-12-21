"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-24 border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-8 text-sm text-graphite">
        <p>Sketches by Susha Hegde. All artwork © the artist.</p>
        <p className="flex gap-5">
          <a href="https://instagram.com/studio.sushiee" className="hover:text-ink" rel="noopener noreferrer" target="_blank">
            Instagram
          </a>
          <Link href="/admin/login" className="hover:text-ink">
            Artist login
          </Link>
        </p>
      </div>
    </footer>
  );
}
