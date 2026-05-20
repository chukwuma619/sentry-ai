import { z } from "zod";

const telemetrySchema = z.object({
  timestamp: z.string().min(1),
  user: z.string().min(1),
  state: z.coerce.number().int(),
  bpm: z.coerce.number().int(),
  temp: z.coerce.number(),
  h2s: z.coerce.number(),
  co: z.coerce.number(),
  ch4: z.coerce.number(),
  o2: z.coerce.number(),
  lat: z.coerce.number(),
  lon: z.coerce.number(),
  ai_status: z.string().min(1),
});

export type TelemetryPayload = z.infer<typeof telemetrySchema>;

export function parseTelemetryBody(body: unknown): TelemetryPayload {
  const result = telemetrySchema.safeParse(body);
  if (!result.success) {
    throw new Error(
      "Invalid telemetry payload. Expected fields: timestamp, user, state, bpm, temp, h2s, co, ch4, o2, lat, lon, ai_status.",
    );
  }
  return result.data;
}

const DEVICE_TIMESTAMP_RE =
  /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;

/** Parses `2026-05-01 16:52:19` from each device reading (one row per request). */
export function parseRecordedAt(timestamp: string): string {
  const trimmed = timestamp.trim();
  if (!DEVICE_TIMESTAMP_RE.test(trimmed)) {
    throw new Error(
      `Invalid timestamp: "${timestamp}". Expected YYYY-MM-DD HH:MM:SS`,
    );
  }
  return trimmed;
}

export function telemetryToInsert(payload: TelemetryPayload) {
  return {
    recordedAt: parseRecordedAt(payload.timestamp),
    user: payload.user,
    state: payload.state,
    bpm: payload.bpm,
    temp: payload.temp,
    h2s: payload.h2s,
    co: payload.co,
    ch4: payload.ch4,
    o2: payload.o2,
    lat: payload.lat,
    lon: payload.lon,
    aiStatus: payload.ai_status,
  };
}
