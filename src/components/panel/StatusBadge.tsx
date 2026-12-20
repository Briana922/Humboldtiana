import type { ManuscriptStatus } from "@prisma/client";
import { manuscriptStatusLabel } from "@/lib/labels";
import { cn } from "@/lib/cn";

const tone: Record<ManuscriptStatus, string> = {
  SUBMITTED: "bg-paper-deep text-ink-soft border-line-strong",
  EDITORIAL_EVALUATION: "bg-earth-100 text-earth-700 border-earth-200",
  UNDER_REVIEW: "bg-[#e6eef4] text-[#2d5470] border-[#c3d6e4]",
  MAJOR_REVISION: "bg-[#fbeee9] text-[#9b3326] border-[#e7b9ad]",
  MINOR_REVISION: "bg-gold-faint text-earth-700 border-gold-soft",
  ACCEPTED: "bg-forest-50 text-forest-700 border-forest-200",
  PROOFREADING: "bg-forest-100 text-forest-800 border-forest-300",
  PUBLISHED: "bg-forest-700 text-paper border-forest-700",
  ARCHIVED: "bg-ink-faint/20 text-ink-muted border-line-strong",
  REJECTED: "bg-[#f3e1dc] text-[#7d2a1f] border-[#e0b2a6]",
  WITHDRAWN: "bg-ink-faint/20 text-ink-muted border-line-strong",
};

export function StatusBadge({ status }: { status: ManuscriptStatus }) {
  return <span className={cn("inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium", tone[status])}>{manuscriptStatusLabel[status]}</span>;
}
