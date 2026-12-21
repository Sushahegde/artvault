import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-24">
      <h1 className="text-5xl font-extrabold tracking-tight">This page isn&apos;t in the sketchbook</h1>
      <p className="mt-4 font-body text-xl text-graphite">The link may be old or mistyped.</p>
      <Link href="/gallery" className="mt-8 inline-block text-ultra underline">
        Go to the gallery
      </Link>
    </div>
  );
}
