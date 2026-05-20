"use client";

import { useEffect, useState } from "react";

import type { SentryDataLog } from "@/db/schema";

const POLL_INTERVAL_MS = 5000;

type LatestResponse = {
  data: SentryDataLog | null;
  error?: string;
};

type MetricCard = {
  label: string;
  value: string;
  hint?: string;
};

function formatRecordedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

function formatCoord(value: number) {
  return value.toFixed(6);
}

function buildMetricCards(record: SentryDataLog): MetricCard[] {
  return [
    { label: "User", value: record.user },
    { label: "State", value: String(record.state) },
    { label: "AI Status", value: record.aiStatus },
    { label: "Heart Rate", value: `${record.bpm} bpm` },
    { label: "Body Temp", value: `${record.temp}°C` },
    { label: "Ambient Temp", value: `${record.amb_temp}°C` },
    { label: "H₂S", value: String(record.h2s), hint: "ppm" },
    { label: "CO", value: String(record.co), hint: "ppm" },
    { label: "CH₄", value: String(record.ch4), hint: "ppm" },
    { label: "O₂", value: String(record.o2), hint: "%" },
    {
      label: "Latitude",
      value: formatCoord(record.lat),
    },
    {
      label: "Longitude",
      value: formatCoord(record.lon),
    },

  ];
}

function MetricCardView({ label, value, hint }: MetricCard) {
  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
        {value}
        {hint ? (
          <span className="ml-1 text-sm font-normal text-zinc-500 dark:text-zinc-400">
            {hint}
          </span>
        ) : null}
      </p>
    </article>
  );
}

export function SentryDashboard() {
  const [record, setRecord] = useState<SentryDataLog | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastFetchedAt, setLastFetchedAt] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadLatest() {
      try {
        const response = await fetch("/api/telemetry/latest", {
          cache: "no-store",
        });
        const body = (await response.json()) as LatestResponse;

        if (!response.ok) {
          throw new Error(body.error ?? "Failed to load telemetry");
        }

        if (cancelled) return;

        setRecord(body.data);
        setError(null);
        setLastFetchedAt(new Date());
      } catch (fetchError) {
        if (cancelled) return;

        const message =
          fetchError instanceof Error
            ? fetchError.message
            : "Failed to load telemetry";
        setError(message);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    const intervalId = window.setInterval(() => {
      void loadLatest();
    }, POLL_INTERVAL_MS);

    void loadLatest();

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  const cards = record ? buildMetricCards(record) : [];

  return (
    <div className="min-h-full bg-zinc-50 px-4 py-8 font-sans dark:bg-black sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
               Live feed
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Sentry Dashboard
            </h1>
            
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 ${
                error
                  ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                  : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  error
                    ? "bg-red-500"
                    : loading
                      ? "animate-pulse bg-emerald-400"
                      : "bg-emerald-500"
                }`}
              />
              {error ? "Connection error" : loading ? "Connecting…" : "Live"}
            </span>
            {lastFetchedAt ? (
              <span>
                Last updated{" "}
                <time dateTime={lastFetchedAt.toISOString()}>
                  {lastFetchedAt.toLocaleTimeString()}
                </time>
              </span>
            ) : null}
          </div>
        </header>

        {error ? (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        ) : null}

        {!error && !loading && !record ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-950">
            <p className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
              No telemetry yet
            </p>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Send data from your Raspberry Pi to{" "}
              <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-900">
                POST /api/telemetry
              </code>{" "}
              and readings will appear here.
            </p>
          </div>
        ) : (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {cards.map((card) => (
              <MetricCardView key={card.label} {...card} />
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
