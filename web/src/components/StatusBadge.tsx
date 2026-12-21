import { STATUS_LABELS } from "@/lib/format";
import type { CommissionStatus } from "@/lib/types";

const COLORS: Record<CommissionStatus, string> = {
  REQUESTED: "bg-nonphoto/40 text-ink",
  ACCEPTED: "bg-ultra/10 text-ultra",
  IN_PROGRESS: "bg-amber-100 text-amber-900",
  COMPLETED: "bg-emerald-100 text-emerald-900",
  DELIVERED: "bg-ok text-white",
  DECLINED: "bg-danger/10 text-danger",
};

export default function StatusBadge({ status }: { status: CommissionStatus }) {
  return <span className={`inline-block px-2.5 py-0.5 text-sm font-semibold ${COLORS[status]}`}>{STATUS_LABELS[status]}</span>;
}
