import { z } from "zod";

const telemetrySchema = z.object({
  timestamp: z.string().min(1),
  user: z.string().min(1),
  state: z.coerce.number().int(),
  bpm: z.string().min(1),
  temp: z.string().min(1),
  h2s: z.string().min(1),
  co: z.string().min(1),
  ch4: z.string().min(1),
  o2: z.string().min(1),
  lat: z.string().min(1),
  lon: z.string().min(1),
  amb_temp: z.string().min(1),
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



export function telemetryToInsert(payload: TelemetryPayload) {
  return {
    recordedAt: payload.timestamp,
    user: payload.user,
    state: payload.state,
    bpm: parseInt(payload.bpm),
    temp: parseFloat(payload.temp),
    h2s: parseFloat(payload.h2s),
    co: parseFloat(payload.co),
    ch4: parseFloat(payload.ch4),
    o2: parseFloat(payload.o2),
    lat: parseFloat(payload.lat),
    lon: parseFloat(payload.lon),
    aiStatus: payload.ai_status,
    amb_temp: parseFloat(payload.amb_temp),
  };
}
