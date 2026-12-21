import { STATUS_LABELS, WORKFLOW } from "@/lib/format";
import type { CommissionStatus } from "@/lib/types";

/** The commission workflow is a real sequence, so it's shown as numbered steps. */
export default function StatusTimeline({ status }: { status: CommissionStatus }) {
  if (status === "DECLINED") {
    return <p className="text-danger">The artist declined this request.</p>;
  }
  const current = WORKFLOW.indexOf(status);
  return (
    <ol className="grid gap-3 sm:grid-cols-5" aria-label="Commission progress">
      {WORKFLOW.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step} aria-current={i === current ? "step" : undefined} className="flex items-center gap-3 sm:flex-col sm:items-start">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                done ? "border-ultra bg-ultra text-white" : "border-rule text-graphite"
              }`}
            >
              {i + 1}
            </span>
            <span className={done ? "font-semibold" : "text-graphite"}>{STATUS_LABELS[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}
