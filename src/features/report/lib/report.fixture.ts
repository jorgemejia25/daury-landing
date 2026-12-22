import type { SharedReport, Tally } from "./shared-report";

export const TOKEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const tally = (due: number, done: number, missed = 0, unrecorded = 0): Tally => ({ due, done, missed, interrupted: due - done - missed - unrecorded, unrecorded });

/** Un reporte inventado con todas las secciones. */
export function sampleReport(days = 7): SharedReport {
  const date = (index: number) => new Date(Date.UTC(2026, 11, 22 - days + 1 + index)).toISOString().slice(0, 10);
  const list = Array.from({ length: days }, (_, index) => index);
  return {
    name: "Rosa", shared_with: "Dra. Pérez", expires_at: "2027-01-19T18:00:00Z", generated_at: "2026-12-22T18:00:00Z",
    timezone: "America/Guatemala", from: date(0), to: date(days - 1),
    routine: {
      total: tally(days * 4, days * 4 - 4, 1, 2),
      days: list.map((index) => ({ date: date(index), ...(index === 2 ? tally(4, 1, 1, 1) : index === days - 1 ? tally(4, 3, 0, 1) : tally(4, 4)) })),
      activities: [
        { title: "Losartán 50 mg", medication: true, times: ["08:00", "20:00"], ...tally(days * 2, days * 2 - 1, 0, 1) },
        { title: "Caminar en el patio", medication: false, times: ["10:00"], ...tally(days, days - 2, 1, 1) },
        { title: "Metformina 850 mg", medication: true, times: ["13:00"], ...tally(days, days - 1) },
      ],
      as_needed: [{ name: "Acetaminofén", strength: "500 mg", reason: "Dolor", max_dose: "3 al día" }],
    },
    vitals: {
      indicated_by: "Dra. Pérez", ranges: { blood_pressure: { min: 90, max: 140, diastolic_min: 60, diastolic_max: 90 }, glucose: { min: 80, max: 130 } },
      readings: [
        ...[[128, 82], [152, 94], [131, 80], [126, 78], [138, 86]].map(([value, diastolic], index) => ({
          type: "blood_pressure" as const, value, diastolic, context: "", occurred_at: `${date(days - 1 - index)}T14:00:00Z`, outside: value > 140,
        })),
        { type: "glucose", value: 118, diastolic: null, context: "fasting", occurred_at: `${date(days - 1)}T13:00:00Z`, outside: false },
        { type: "glucose", value: 142, diastolic: null, context: "after_meal", occurred_at: `${date(days - 3)}T20:00:00Z`, outside: true },
        { type: "weight", value: 61.5, diastolic: null, context: "", occurred_at: `${date(days - 2)}T13:00:00Z`, outside: false },
      ],
    },
    appointments: [{ title: "Control de presión", reason: "Revisión mensual", place: "Clínica Central", date: "2026-12-29", time: "10:30", questions: [{ text: "¿Puede tomar la pastilla con comida?", answer: "" }, { text: "¿Hace falta otro examen?", answer: "Sí, en enero." }] }],
    profile: { birth_date: "1948-03-04", blood_type: "O+", weight_kg: 61.5, height_cm: 154, allergies: [{ name: "Penicilina", kind: "medication" }], conditions: ["Hipertensión", "Diabetes tipo 2"], medications: [{ name: "Losartán", dose: "50 mg" }], notes: "Usa lentes para leer." },
    notes: [{ text: "Durmió bien y desayunó completo.", occurred_at: `${date(days - 1)}T15:00:00Z` }],
  };
}
