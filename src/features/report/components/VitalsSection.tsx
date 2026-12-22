import type { Lang, Messages } from "../lib/messages";
import { limitsText, momentLabel, readingText, UNITS, VITAL_TYPES, type Reading, type VitalRange, type Vitals, type VitalType } from "../lib/shared-report";
import { Empty, PANEL, Section } from "./ReportView";

export function VitalsSection({ vitals, timezone, t, lang }: { vitals: Vitals; timezone: string; t: Messages; lang: Lang }) {
  const groups = VITAL_TYPES.map((type) => ({ type, readings: vitals.readings.filter((reading) => reading.type === type) })).filter(({ readings }) => readings.length > 0);
  return (
    <Section title={t.vitals} detail={vitals.indicated_by && Object.keys(vitals.ranges).length > 0 ? t.rangeBy(vitals.indicated_by) : undefined}>
      {groups.length === 0 ? <Empty>{t.noVitals}</Empty> : (
        <div className="grid items-start gap-3 md:grid-cols-2">
          {groups.map((group) => <VitalCard key={group.type} {...group} range={vitals.ranges[group.type]} timezone={timezone} t={t} lang={lang} />)}
        </div>
      )}
    </Section>
  );
}

function VitalCard({ type, readings, range, timezone, t, lang }: { type: VitalType; readings: Reading[]; range?: VitalRange; timezone: string; t: Messages; lang: Lang }) {
  const latest = readings[0];
  const outside = readings.filter((reading) => reading.outside).length;
  const limits = range ? [limitsText(range.min, range.max, t), limitsText(range.diastolic_min, range.diastolic_max, t)].filter(Boolean).join(" / ") : "";
  const moment = (at: string) => momentLabel(at, lang, timezone, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  return (
    <article className={`${PANEL} break-inside-avoid p-5`}>
      <h3 className="m-0 text-base font-semibold">{t.types[type]}</h3>
      <p className="mt-1 mb-0 font-display text-[34px] leading-tight font-extrabold tracking-[-0.03em]">{readingText(latest)} <span className="font-sans text-base font-normal tracking-normal text-ink-soft">{UNITS[type]}</span></p>
      <p className="m-0 text-sm text-ink-soft">{moment(latest.occurred_at)}</p>
      {readings.length > 1 && <Trend readings={readings} range={range} label={t.chart(t.types[type])} />}
      <p className="mt-3 mb-0 text-sm text-ink-soft">{limits ? `${t.range}: ${limits}` : t.noRange}</p>
      <p className={`m-0 text-sm ${outside ? "font-semibold text-[#a82c2c]" : "text-ink-soft"}`}>{outside ? t.outsideCount(outside, readings.length) : t.readings(readings.length)}</p>
      <details className="mt-2 text-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-brand print:hidden">{t.allReadings}</summary>
        <table className="w-full border-collapse text-left tabular-nums">
          <thead className="text-ink-soft"><tr><th className="py-1.5 font-normal">{t.when}</th><th className="py-1.5 font-normal">{t.value}</th></tr></thead>
          <tbody>
            {readings.map((reading, index) => (
              <tr key={index} className="border-0 border-t border-solid border-rule align-top">
                <td className="py-2 pr-3">{moment(reading.occurred_at)}</td>
                <td className="py-2"><span className="font-semibold">{readingText(reading)}</span>
                  {(reading.context === "fasting" || reading.context === "after_meal") && <span className="text-ink-soft"> · {t[reading.context]}</span>}
                  {reading.outside && <span className="block text-[#a82c2c]">{t.outside}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </article>
  );
}

const WIDTH = 400;
const HEIGHT = 120;
const EDGE = 8;

/** Las mediciones en el tiempo, sobre la franja del rango indicado. Las de fuera son rombos, no solo otro color. */
function Trend({ readings, range, label }: { readings: Reading[]; range?: VitalRange; label: string }) {
  const points = [...readings].reverse().map((reading) => ({ ...reading, at: Date.parse(reading.occurred_at) }));
  const limits = [range?.min, range?.max, range?.diastolic_min, range?.diastolic_max].filter((limit) => limit !== undefined);
  const values = [...points.flatMap(({ value, diastolic }) => (diastolic === null ? [value] : [value, diastolic])), ...limits];
  const spread = Math.max(...values) - Math.min(...values) || 1;
  const low = Math.min(...values) - spread * 0.1;
  const high = Math.max(...values) + spread * 0.1;
  const first = points[0].at;
  const x = (at: number) => EDGE + ((at - first) / (points[points.length - 1].at - first || 1)) * (WIDTH - EDGE * 2);
  const y = (value: number) => HEIGHT - ((value - low) / (high - low)) * HEIGHT;
  const band = (min?: number, max?: number) => {
    if (min === undefined && max === undefined) return null;
    const top = y(max ?? high);
    return (
      <>
        <rect x={0} width={WIDTH} y={top} height={y(min ?? low) - top} fill="#e7f4ec" />
        {[min, max].map((limit, index) => limit !== undefined && <line key={index} x1={0} x2={WIDTH} y1={y(limit)} y2={y(limit)} stroke="#2e9e5b" strokeOpacity={0.55} strokeDasharray="4 4" />)}
      </>
    );
  };
  const pressure = points[0].diastolic !== null;
  const line = (pick: (reading: Reading) => number) => points.map((point, index) => `${index ? "L" : "M"}${x(point.at).toFixed(1)} ${y(pick(point)).toFixed(1)}`).join("");
  const dot = (value: number, point: (typeof points)[number], key: string) => {
    const [cx, cy] = [x(point.at), y(value)];
    return point.outside
      ? <path key={key} d={`M${cx} ${cy - 6}L${cx + 6} ${cy}L${cx} ${cy + 6}L${cx - 6} ${cy}Z`} fill="#c23b3b" stroke="#fff" strokeWidth={1.5} />
      : <circle key={key} cx={cx} cy={cy} r={4} fill="#2358e8" stroke="#fff" strokeWidth={1.5} />;
  };
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="mt-4 block h-auto w-full overflow-visible [print-color-adjust:exact]">
      {/* Con presión, un solo límite abierto taparía la otra línea: cada franja llega hasta la mitad del espacio. */}
      {band(range?.min ?? (pressure && range?.max !== undefined ? range.diastolic_max : undefined), range?.max)}
      {pressure && band(range?.diastolic_min, range?.diastolic_max)}
      <path d={line((reading) => reading.value)} fill="none" stroke="#2358e8" strokeWidth={2} strokeLinejoin="round" />
      {pressure && <path d={line((reading) => reading.diastolic ?? 0)} fill="none" stroke="#2358e8" strokeOpacity={0.55} strokeWidth={2} strokeLinejoin="round" />}
      {points.map((point, index) => [dot(point.value, point, `a${index}`), point.diastolic === null ? null : dot(point.diastolic, point, `b${index}`)])}
    </svg>
  );
}
