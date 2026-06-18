"use client";

import { DAY_TYPE_LABELS, DAY_TYPE_COLORS } from "@/lib/types";
import type { DayType } from "@/lib/types";

export default function StatusBadge({ type }: { type: DayType }) {
  if (type === "normal") return null;
  const { badge } = DAY_TYPE_COLORS[type];
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${badge}`}>
      {DAY_TYPE_LABELS[type]}
    </span>
  );
}
