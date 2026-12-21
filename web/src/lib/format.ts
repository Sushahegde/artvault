import type { CommissionStatus } from "./types";

export const STATUS_LABELS: Record<CommissionStatus, string> = {
  REQUESTED: "Requested",
  ACCEPTED: "Accepted",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  DELIVERED: "Delivered",
  DECLINED: "Declined",
};

/** Mirrors CommissionStatus.canMoveTo() on the backend, so the admin only sees valid next steps. */
export const NEXT_STATUSES: Record<CommissionStatus, CommissionStatus[]> = {
  REQUESTED: ["ACCEPTED", "DECLINED"],
  ACCEPTED: ["IN_PROGRESS", "DECLINED"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: ["DELIVERED"],
  DELIVERED: [],
  DECLINED: [],
};

export const WORKFLOW: CommissionStatus[] = ["REQUESTED", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "DELIVERED"];

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function formatRupees(amount: number | null | undefined) {
  if (amount === null || amount === undefined) return "";
  return "₹" + amount.toLocaleString("en-IN");
}
