import type { Lang, Messages } from "../lib/messages";
import { dayLabel, percent, type Routine } from "../lib/shared-report";
import { Empty, PANEL, Section } from "./ReportView";

export function RoutineSection({ routine, t, lang }: { routine: Routine; t: Messages; lang: Lang }) {
  const { total } = routine;
  const busiest = Math.max(1, ...routine.days.map((day) => day.due));
  const rest = [[t.missed, total.missed], [t.interrupted, total.interrupted], [t.unrecorded, total.unrecorded]] as const;
  return (
    <Section title={t.routine}>
      {total.due === 0 ? <Empty>{t.noRoutine}</Empty> : (
        <>
          <div className="grid gap-6 rounded-[28px] bg-brand p-6 text-white [print-color-adjust:exact] sm:grid-cols-[auto_1fr] sm:items-end sm:justify-between">
            <p className="m-0"><span className="block font-display text-[56px] leading-none font-extrabold tracking-[-0.04em]">{percent(total)}%</span><span className="mt-1 block">{t.ofDone(total.done, total.due)}</span></p>
            <dl className="m-0 flex flex-wrap gap-x-9 gap-y-3 sm:justify-end">
              {rest.map(([label, count]) => <div key={label} className="flex flex-col-reverse"><dt className="text-sm text-white/85">{label}</dt><dd className="m-0 font-display text-[28px] leading-tight font-bold">{count}</dd></div>)}
            </dl>
          </div>
          <div className={`${PANEL} mt-3 break-inside-avoid p-5`}>
            <h3 className="m-0 mb-4 text-base font-semibold">{t.byDay}</h3>
            <ol className="m-0 flex h-[120px] list-none items-stretch gap-[3px] p-0 sm:gap-1.5">
              {routine.days.map((day, index) => {
                const label = t.dayDetail(dayLabel(day.date, lang, { weekday: "long", day: "numeric", month: "long" }), day.done, day.due);
                // Con 30 días solo cabe una fecha por semana.
                const dated = routine.days.length <= 7 || (routine.days.length - 1 - index) % 7 === 0;
                return (
                  <li key={day.date} title={label} className="relative flex min-w-0 flex-1 flex-col justify-end">
                    <span className="sr-only">{label}</span>
                    <span aria-hidden="true" className="flex flex-1 items-end">
                      <span className="flex w-full flex-col justify-end overflow-hidden rounded-md bg-[#d9d5ca] [print-color-adjust:exact]" style={{ height: `${(day.due / busiest) * 100}%` }}>
                        <span className="block w-full bg-brand" style={{ height: `${day.due ? (day.done / day.due) * 100 : 0}%` }} />
                      </span>
                    </span>
                    <span aria-hidden="true" className="mt-2 flex h-5 justify-center text-xs whitespace-nowrap text-ink-soft">{dated ? dayLabel(day.date, lang, routine.days.length <= 7 ? { weekday: "short", day: "numeric" } : { day: "numeric" }) : ""}</span>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className={`${PANEL} mt-3 p-5`}>
            <h3 className="m-0 mb-3 text-base font-semibold">{t.byActivity}</h3>
            <ul className="m-0 grid list-none gap-1.5 p-0">
              {routine.activities.map((item, index) => {
                const aside = [item.missed && `${t.missed}: ${item.missed}`, item.interrupted && `${t.interrupted}: ${item.interrupted}`, item.unrecorded && `${t.unrecorded}: ${item.unrecorded}`].filter(Boolean);
                return (
                  <li key={index} className="relative break-inside-avoid overflow-hidden rounded-xl bg-canvas px-4 py-3 [print-color-adjust:exact]">
                    <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-[#dbe5fd]" style={{ width: `${percent(item) ?? 0}%` }} />
                    <div className="relative flex items-baseline justify-between gap-4">
                      <p className="m-0 min-w-0 [overflow-wrap:anywhere]"><span className="font-semibold">{item.title}</span> <span className="text-sm text-ink-soft">{item.times.join(", ")}</span>
                        {aside.length > 0 && <span className="block text-sm text-ink-soft">{aside.join(" · ")}</span>}
                      </p>
                      <p className="m-0 text-right font-semibold whitespace-nowrap tabular-nums">{item.due ? t.ofDone(item.done, item.due) : "—"}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            {total.unrecorded > 0 && <p className="mt-3 mb-0 text-sm text-ink-soft">{t.unrecordedNote}</p>}
          </div>
        </>
      )}
      {routine.as_needed.length > 0 && (
        <div className={`${PANEL} mt-3 break-inside-avoid p-5`}>
          <h3 className="m-0 mb-2 text-base font-semibold">{t.asNeeded}</h3>
          <ul className="m-0 grid list-none gap-2 p-0">
            {routine.as_needed.map((item, index) => (
              <li key={index}><span className="font-semibold">{[item.name, item.strength].filter(Boolean).join(" ")}</span>
                <span className="text-ink-soft">{item.reason && ` · ${item.reason}`}{item.max_dose && ` · ${t.maxDose}: ${item.max_dose}`}</span></li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
