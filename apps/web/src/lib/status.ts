/**
 * One colour language for document and record states across every module
 * (plan §14.4: show Draft, Pending, Approved, Posted, Reversed and Cancelled consistently).
 */
export type Tone = "green" | "blue" | "amber" | "red" | "grey" | "purple";

export const TONE_CLASS: Record<Tone, string> = {
  green: "bg-green-100 text-green-800",
  blue: "bg-blue-100 text-blue-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-800",
  grey: "bg-slate-100 text-slate-700",
  purple: "bg-violet-100 text-violet-800",
};

const STATUS_TONE: Record<string, Tone> = {
  Posted: "green", Paid: "green", Active: "green", Completed: "green", Received: "green",
  Matched: "green", Healthy: "green", Filed: "green", Sent: "green", Passed: "green",
  Adjusted: "green", Billed: "green", Invoiced: "green", Settled: "green", Published: "green",
  On: "green", Delivered: "green", Allocated: "green", Current: "green",
  Approved: "blue", Open: "blue", Ready: "blue", Scheduled: "blue", "In transit": "blue",
  Dispatched: "blue", Invited: "blue", Trial: "blue", Reminded: "blue",
  Pending: "amber", Partial: "amber", Due: "amber", "Due soon": "amber", Inspecting: "amber",
  Unallocated: "amber", Unmatched: "amber", Review: "amber", Degraded: "amber",
  "Near limit": "amber", "Past due": "amber", Held: "amber",
  Overdue: "red", Failed: "red", Rejected: "red", Expired: "red", Suspended: "red",
  Draft: "grey", Closed: "grey", Off: "grey", Archived: "grey", Ended: "grey",
  Cancelled: "grey", "Not started": "grey",
  Reversed: "purple",
};

export function statusTone(status: string): Tone {
  return STATUS_TONE[status] ?? "grey";
}
