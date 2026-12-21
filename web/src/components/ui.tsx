import type { ComponentProps, ReactNode } from "react";

/** Small shared form and feedback pieces, so every form looks and behaves the same. */

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="font-semibold">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-sm text-graphite">{hint}</p>}
      {error && (
        <p className="text-sm text-danger" id={`${htmlFor}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass =
  "w-full border border-rule bg-sheet px-3 py-2.5 text-ink placeholder:text-graphite/70 focus:border-ultra focus:outline-none focus:ring-2 focus:ring-nonphoto aria-[invalid=true]:border-danger";

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={`${inputClass} font-body text-[17px] leading-relaxed ${props.className ?? ""}`} />;
}

export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function Button({ variant = "primary", ...props }: ComponentProps<"button"> & { variant?: "primary" | "quiet" | "danger" }) {
  const styles = {
    primary: "bg-ultra text-white hover:bg-ultra-dark disabled:opacity-60",
    quiet: "border border-rule bg-sheet text-ink hover:border-ink disabled:opacity-60",
    danger: "border border-danger/40 bg-sheet text-danger hover:bg-danger hover:text-white disabled:opacity-60",
  }[variant];
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 font-semibold transition-colors ${styles} ${props.className ?? ""}`}
    />
  );
}

export function Alert({ kind = "error", children }: { kind?: "error" | "success"; children: ReactNode }) {
  const styles = kind === "error" ? "border-danger/40 text-danger" : "border-ok/40 text-ok";
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`border-l-4 bg-sheet px-4 py-3 ${styles}`}>
      {children}
    </div>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <p role="status" className="py-16 text-center text-graphite">
      {label}
    </p>
  );
}
