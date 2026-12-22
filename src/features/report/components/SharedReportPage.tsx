"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Image from "next/image";
import { messages, type Lang } from "../lib/messages";
import { openReport, reportToken, type Failure, type Period, type SharedReport } from "../lib/shared-report";
import { ReportView } from "./ReportView";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}
const browserLanguage = (): Lang => (navigator.language.toLowerCase().startsWith("es") ? "es" : "en");

/** Pide el código y muestra el reporte. El código y los datos viven solo en la memoria de esta página. */
export function SharedReportPage() {
  const fragment = useSyncExternalStore(subscribe, () => window.location.hash, () => null);
  const lang = useSyncExternalStore(subscribe, browserLanguage, () => "es" as const);
  const t = messages[lang];
  const token = reportToken(fragment);
  const [code, setCode] = useState("");
  const [days, setDays] = useState<Period>(7);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [opened, setOpened] = useState<{ token: string; report: SharedReport } | null>(null);

  const load = async (period: Period) => {
    if (!token || busy) return;
    setBusy(true);
    setFailure(null);
    const result = await openReport(token, code, period);
    setBusy(false);
    if ("report" in result) {
      setDays(period);
      setOpened({ token, report: result.report });
      return;
    }
    setFailure(result.failure);
    // Si la familia dejó de compartir mientras tanto, el reporte deja de verse. Sin conexión se queda el que hay.
    if (result.failure.kind !== "offline" && result.failure.kind !== "busy") {
      setOpened(null);
      setCode("");
    }
  };
  const submit = (event: FormEvent) => { event.preventDefault(); void load(7); };
  const close = () => { setOpened(null); setCode(""); setFailure(null); };

  const problem = failure && (failure.kind === "code" ? t.wrong(failure.left) : t[failure.kind]);
  // Otro enlace en la misma pestaña no muestra el reporte del anterior.
  if (opened && opened.token === token) {
    return <ReportView report={opened.report} t={t} lang={lang} days={days} busy={busy} problem={problem} onPeriod={(period) => void load(period)} onClose={close} />;
  }

  const dead = failure?.kind === "locked" || failure?.kind === "unavailable";
  const broken = fragment !== null && !token;
  return (
    <main lang={lang} className="grid min-h-svh place-items-center bg-canvas px-5 py-12 text-ink">
      <section aria-labelledby="gate-title" className="w-full max-w-md rounded-[28px] border border-rule bg-surface p-7 sm:p-9">
        <div className="mb-6 grid size-16 place-items-center rounded-full bg-brand">
          <Image src="/logo.svg" width={36} height={30} alt="Daury" priority unoptimized />
        </div>
        <h1 id="gate-title" className="m-0 font-display text-[34px] leading-[1.05] font-extrabold tracking-[-0.03em]">{t.gateTitle}</h1>
        {broken || dead ? (
          <p role="alert" className="mt-4 mb-0 text-base leading-relaxed text-ink-soft">{broken ? t.badLink : problem}</p>
        ) : (
          <form onSubmit={submit} className="mt-4 grid gap-4">
            <p className="m-0 text-base leading-relaxed text-ink-soft">{t.gateBody}</p>
            <label className="grid gap-2 text-sm font-semibold">
              {t.code}
              <input
                value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric" autoComplete="one-time-code" autoFocus aria-invalid={failure?.kind === "code"} aria-describedby="code-problem"
                className="h-16 w-full rounded-2xl border border-rule bg-canvas px-4 text-center font-mono text-[28px] font-semibold tracking-[0.35em] text-ink"
              />
            </label>
            <p id="code-problem" role="alert" className="m-0 text-sm leading-relaxed font-medium text-[#a82c2c] empty:hidden">{problem}</p>
            <button type="submit" disabled={code.length !== 6 || busy || !token} className="min-h-13 cursor-pointer rounded-full border-0 bg-brand px-5 font-sans text-base font-bold text-white disabled:cursor-default disabled:opacity-45">
              {busy ? t.opening : t.open}
            </button>
            <p className="m-0 text-center text-sm text-ink-soft">{t.privacy}</p>
          </form>
        )}
      </section>
    </main>
  );
}
