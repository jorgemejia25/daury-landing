import Image from "next/image";
import { Printer, X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import type { Lang, Messages } from "../lib/messages";
import { ageOn, dayLabel, momentLabel, type Appointment, type Period, type Profile, type SharedReport } from "../lib/shared-report";
import { RoutineSection } from "./RoutineSection";
import { VitalsSection } from "./VitalsSection";

export const PANEL = "rounded-[20px] border border-rule bg-surface";

export function Section({ title, detail, children }: { title: string; detail?: string; children: ReactNode }) {
  return (
    <section className="mt-10 print:mt-6">
      <div className="mb-3 flex break-after-avoid flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="m-0 font-display text-[22px] leading-tight font-bold tracking-[-0.02em]">{title}</h2>
        {detail && <p className="m-0 text-sm text-ink-soft">{detail}</p>}
      </div>
      {children}
    </section>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => <p className={`${PANEL} m-0 p-5 text-ink-soft`}>{children}</p>;

interface Props {
  report: SharedReport; t: Messages; lang: Lang; days: Period; busy: boolean; problem: string | null;
  onPeriod: (days: Period) => void; onClose: () => void;
}

export function ReportView({ report, t, lang, days, busy, problem, onPeriod, onClose }: Props) {
  // Lo plegado también se imprime.
  useEffect(() => {
    const unfold = () => document.querySelectorAll("details").forEach((details) => { details.open = true; });
    window.addEventListener("beforeprint", unfold);
    return () => window.removeEventListener("beforeprint", unfold);
  }, []);
  const long = { day: "numeric", month: "long", year: "numeric" } as const;
  const action = "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-rule bg-surface px-4 font-sans text-sm font-semibold text-ink";
  return (
    <main lang={lang} aria-busy={busy} className="min-h-svh bg-canvas px-5 pt-6 pb-16 text-ink print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto max-w-[960px]">
        <header>
          <div className="flex items-center justify-between gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-brand"><Image src="/logo.svg" width={25} height={21} alt="Daury" unoptimized /></span>
            <div className="flex gap-2 print:hidden">
              <button type="button" className={action} onClick={() => window.print()}><Printer size={17} aria-hidden="true" />{t.print}</button>
              <button type="button" className={action} onClick={onClose}><X size={17} aria-hidden="true" />{t.close}</button>
            </div>
          </div>
          <h1 className="mt-7 mb-0 font-display text-[clamp(2rem,5vw,2.75rem)] leading-[1.02] font-extrabold tracking-[-0.035em]">{t.title(report.name)}</h1>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <p className="m-0 text-ink-soft">
              {dayLabel(report.from, lang, { day: "numeric", month: "short" })} – {dayLabel(report.to, lang, { day: "numeric", month: "short", year: "numeric" })} · {t.sharedWith(report.shared_with)}
            </p>
            <div role="group" aria-label={t.period} className="flex rounded-full border border-rule bg-surface p-1 print:hidden">
              {([7, 30] as const).map((option) => (
                <button key={option} type="button" aria-pressed={days === option} disabled={busy} onClick={() => { if (option !== days) onPeriod(option); }}
                  className="min-h-10 cursor-pointer rounded-full border-0 bg-transparent px-5 font-sans text-sm font-semibold text-ink-soft aria-pressed:bg-ink aria-pressed:text-white disabled:opacity-60">
                  {t.days(option)}
                </button>
              ))}
            </div>
          </div>
          <p role="alert" className="mt-3 mb-0 text-sm font-medium text-[#a82c2c] empty:hidden">{problem}</p>
        </header>

        {report.routine && <RoutineSection routine={report.routine} t={t} lang={lang} />}
        {report.vitals && <VitalsSection vitals={report.vitals} timezone={report.timezone} t={t} lang={lang} />}
        {report.appointments && <Appointments appointments={report.appointments} t={t} lang={lang} />}
        {report.profile && <ProfileSection profile={report.profile} today={report.to} t={t} />}
        {report.notes && (
          <Section title={t.notes}>
            {report.notes.length === 0 ? <Empty>{t.noNotes}</Empty> : (
              <ul className={`${PANEL} m-0 list-none px-5 py-1`}>
                {report.notes.map((note, index) => (
                  <li key={index} className="break-inside-avoid border-0 border-b border-solid border-rule py-4 last:border-b-0">
                    <p className="m-0 text-sm text-ink-soft">{momentLabel(note.occurred_at, lang, report.timezone, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p>
                    <p className="mt-1 mb-0 leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line">{note.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        )}

        <footer className="mt-10 text-sm leading-relaxed text-ink-soft">
          <p className="m-0">{t.source}</p>
          <p className="m-0">{t.expires(momentLabel(report.expires_at, lang, report.timezone, long))}</p>
        </footer>
      </div>
    </main>
  );
}

function Appointments({ appointments, t, lang }: { appointments: Appointment[]; t: Messages; lang: Lang }) {
  return (
    <Section title={t.appointments}>
      {appointments.length === 0 ? <Empty>{t.noAppointments}</Empty> : (
        <ul className="m-0 grid list-none gap-3 p-0">
          {appointments.map((item, index) => (
            <li key={index} className={`${PANEL} grid break-inside-avoid gap-x-6 gap-y-3 p-5 sm:grid-cols-[130px_1fr]`}>
              <p className="m-0 font-semibold">
                {dayLabel(item.date, lang, { day: "numeric", month: "short", year: "numeric" })}
                {item.time && <span className="block font-normal text-ink-soft">{item.time}</span>}
              </p>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h3 className="m-0 text-base font-semibold">{item.title}</h3>
                {(item.reason || item.place) && <p className="mt-0.5 mb-0 text-ink-soft">{[item.reason, item.place].filter(Boolean).join(" · ")}</p>}
                {item.questions.length === 0 ? <p className="mt-3 mb-0 text-sm text-ink-soft">{t.noQuestions}</p> : (
                  <ul className="mt-3 mb-0 grid gap-2 pl-5">
                    {item.questions.map((question, position) => (
                      <li key={position} className="leading-relaxed">{question.text}{question.answer && <span className="block whitespace-pre-line text-ink-soft">{question.answer}</span>}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function ProfileSection({ profile, today, t }: { profile: Profile; today: string; t: Messages }) {
  const age = ageOn(profile.birth_date, today);
  const facts = [
    age === null ? null : t.age(age),
    profile.blood_type && profile.blood_type !== "unknown" ? `${t.blood} ${profile.blood_type}` : null,
    profile.weight_kg === null ? null : `${t.weight} ${profile.weight_kg} kg`,
    profile.height_cm === null ? null : `${t.height} ${profile.height_cm} cm`,
  ].filter((fact) => fact !== null);
  const lists = [
    { title: t.allergies, items: profile.allergies.map((item) => item.name) },
    { title: t.conditions, items: profile.conditions },
    { title: t.medications, items: profile.medications.map((item) => [item.name, item.dose].filter(Boolean).join(", ")) },
  ];
  if (facts.length === 0 && !profile.notes && lists.every(({ items }) => items.length === 0)) return <Section title={t.profile}><Empty>{t.noProfile}</Empty></Section>;
  return (
    <Section title={t.profile}>
      <div className={`${PANEL} p-5 [overflow-wrap:anywhere]`}>
        {facts.length > 0 && <p className="m-0 mb-5 text-lg font-semibold">{facts.join(" · ")}</p>}
        <dl className="m-0 grid gap-5 sm:grid-cols-3">
          {lists.map(({ title, items }) => (
            <div key={title}>
              <dt className="text-sm text-ink-soft">{title}</dt>
              {(items.length ? items : [t.none]).map((item, index) => <dd key={index} className="mt-1 ml-0 leading-snug">{item}</dd>)}
            </div>
          ))}
        </dl>
        {profile.notes && <><h3 className="mt-5 mb-1 text-sm font-normal text-ink-soft">{t.other}</h3><p className="m-0 leading-relaxed whitespace-pre-line">{profile.notes}</p></>}
      </div>
    </Section>
  );
}
