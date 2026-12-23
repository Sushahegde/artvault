import type { Metadata } from "next";

// Keeps the admin studio out of search results. (Not robots.txt: that would advertise the path,
// and crawlers blocked there never see this noindex.)
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
