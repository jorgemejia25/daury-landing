/**
 * Reporte compartido con un profesional. El secreto del enlace viaja en el fragmento, que el navegador no envía
 * a este sitio, y la página pide el reporte directamente a la API: los datos de salud no pasan por el sitio.
 */
export type Period = 7 | 30;

export interface Tally { due: number; done: number; missed: number; interrupted: number; unrecorded: number }
export interface Routine {
  total: Tally;
  days: (Tally & { date: string })[];
  activities: (Tally & { title: string; medication: boolean; times: string[] })[];
  as_needed: { name: string; strength: string; reason: string; max_dose: string }[];
}
export const VITAL_TYPES = ["blood_pressure", "glucose", "weight", "oxygen", "pulse"] as const;
export type VitalType = (typeof VITAL_TYPES)[number];
export interface VitalRange { min?: number; max?: number; diastolic_min?: number; diastolic_max?: number }
export interface Reading { type: VitalType; value: number; diastolic: number | null; context: string; occurred_at: string; outside: boolean }
export interface Vitals { indicated_by: string; ranges: Partial<Record<VitalType, VitalRange>>; readings: Reading[] }
export interface Appointment { title: string; reason: string; place: string; date: string; time: string; questions: { text: string; answer: string }[] }
export interface Profile {
  birth_date: string; blood_type: string; weight_kg: number | null; height_cm: number | null;
  allergies: { name: string; kind: string }[]; conditions: string[]; medications: { name: string; dose: string }[]; notes: string;
}
/** Una sección que la familia no comparte llega como `null`. */
export interface SharedReport {
  name: string; shared_with: string; expires_at: string; generated_at: string; timezone: string; from: string; to: string;
  routine: Routine | null; vitals: Vitals | null; appointments: Appointment[] | null; profile: Profile | null;
  notes: { text: string; occurred_at: string }[] | null;
}

export type Failure = { kind: "code"; left: number } | { kind: "locked" | "unavailable" | "busy" | "offline" };

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "https://api.daury.cloud").replace(/\/$/, "");

/** El secreto del enlace, o null si falta, está mal escrito o viene repetido. */
export function reportToken(fragment: string | null): string | null {
  const values = new URLSearchParams(fragment?.slice(1)).getAll("t");
  return values.length === 1 && /^[A-HJ-NP-Z2-9]{32}$/.test(values[0]) ? values[0] : null;
}

/** Pide el reporte. Nada se guarda en el navegador. */
export async function openReport(token: string, code: string, days: Period): Promise<{ report: SharedReport } | { failure: Failure }> {
  try {
    const response = await fetch(`${API_URL}/v1/shared-report`, {
      method: "POST", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, code, days }),
    });
    const body = await response.json();
    if (response.ok) return { report: body.data };
    switch (body?.error?.code) {
      case "wrong_code": return { failure: { kind: "code", left: body.error.attempts_left } };
      case "report_locked": return { failure: { kind: "locked" } };
      case "report_unavailable": return { failure: { kind: "unavailable" } };
      case "rate_limited": return { failure: { kind: "busy" } };
    }
  } catch { /* Sin conexión, o una respuesta que no es de la API. */ }
  return { failure: { kind: "offline" } };
}

export const percent = ({ done, due }: Tally) => (due > 0 ? Math.round((done / due) * 100) : null);

/** Una fecha local (AAAA-MM-DD) sin moverla de día por la zona horaria de quien la lee. */
export function dayLabel(date: string, lang: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(lang, { ...options, timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

/** Un instante, en la hora de la persona cuidada. */
export function momentLabel(at: string, lang: string, timeZone: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(lang, { ...options, timeZone }).format(new Date(at));
}

export function ageOn(birthDate: string, today: string): number | null {
  if (!birthDate) return null;
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4)) - (today.slice(5) < birthDate.slice(5) ? 1 : 0);
  return years >= 0 && years < 130 ? years : null;
}

export const UNITS: Record<VitalType, string> = { blood_pressure: "mmHg", glucose: "mg/dL", weight: "kg", oxygen: "%", pulse: "" };
export const readingText = ({ value, diastolic }: Pick<Reading, "value" | "diastolic">) => (diastolic === null ? String(value) : `${value}/${diastolic}`);

/** "90 a 140", "máx. 140", "mín. 92"; vacío sin límites. */
export function limitsText(low: number | undefined, high: number | undefined, t: { to: string; max: string; min: string }): string {
  if (low !== undefined && high !== undefined) return `${low} ${t.to} ${high}`;
  if (high !== undefined) return `${t.max} ${high}`;
  return low !== undefined ? `${t.min} ${low}` : "";
}
