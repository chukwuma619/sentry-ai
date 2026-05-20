import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { sentryDataLogs } from "@/db/schema";
import {
  parseTelemetryBody,
  telemetryToInsert,
} from "@/lib/telemetry";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
    console.log(body);
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON" },
      { status: 400 },
    );
  }

  if (Array.isArray(body)) {
    return NextResponse.json(
      { error: "Send one record per request (a single JSON object, not an array)" },
      { status: 400 },
    );
  }

  let record;
  try {
    const payload = parseTelemetryBody(body);
    record = telemetryToInsert(payload);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Invalid telemetry record";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const db = getDb();
    const [inserted] = await db
      .insert(sentryDataLogs)
      .values(record)
      .returning({ id: sentryDataLogs.id });

    return NextResponse.json(
      { ok: true, id: inserted.id },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save telemetry record:", error);
    return NextResponse.json(
      { error: "Failed to save telemetry record" },
      { status: 500 },
    );
  }
}
