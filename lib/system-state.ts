export type SystemStateCode = 0 | 1 | 2 | 3;

export type SystemStateTone =
  | "normal"
  | "monitoring"
  | "impact"
  | "critical"
  | "unknown";

const STATE_LABELS: Record<SystemStateCode, string> = {
  0: "NORMAL",
  1: "MONITORING",
  2: "IMPACT",
  3: "CRITICAL",
};

export function getSystemStateLabel(state: number): string {
  switch (state) {
    case 0:
      return STATE_LABELS[0];
    case 1:
      return STATE_LABELS[1];
    case 2:
      return STATE_LABELS[2];
    case 3:
      return STATE_LABELS[3];
    default:
      return `UNKNOWN (${state})`;
  }
}

export function getSystemStateTone(state: number): SystemStateTone {
  switch (state) {
    case 0:
      return "normal";
    case 1:
      return "monitoring";
    case 2:
      return "impact";
    case 3:
      return "critical";
    default:
      return "unknown";
  }
}

export const SYSTEM_STATE_TONE_STYLES: Record<
  SystemStateTone,
  { badge: string; card: string; dot: string }
> = {
  normal: {
    badge:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    card: "border-emerald-200 dark:border-emerald-900",
    dot: "bg-emerald-500",
  },
  monitoring: {
    badge: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
    card: "border-amber-200 dark:border-amber-900",
    dot: "bg-amber-500",
  },
  impact: {
    badge: "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-300",
    card: "border-orange-200 dark:border-orange-900",
    dot: "bg-orange-500",
  },
  critical: {
    badge: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
    card: "border-red-300 dark:border-red-900",
    dot: "bg-red-500 animate-pulse",
  },
  unknown: {
    badge: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    card: "border-zinc-200 dark:border-zinc-800",
    dot: "bg-zinc-400",
  },
};
