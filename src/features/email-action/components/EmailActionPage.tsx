"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { Check, Clock, Eye, EyeOff, Loader2, TriangleAlert } from "lucide-react";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  applyActionCode,
  checkActionCode,
  confirmPasswordReset,
  getAuth,
  verifyPasswordResetCode,
  type Auth,
} from "firebase/auth";
import {
  actionFailure,
  MIN_PASSWORD_LENGTH,
  isVerifiedReturn,
  parseActionParams,
  passwordProblem,
  type ActionMode,
} from "../lib/action-params";
import { messages, type ActionMessages } from "../lib/messages";

const APP_URL = "daury://";
// TODO: cambiar a la página de descarga de Daury cuando exista en el sitio.
const DOWNLOAD_URL = "/";
const AUTO_OPEN_DELAY_MS = 1200;

type State =
  | { kind: "loading" }
  | { kind: "done"; mode: ActionMode }
  | { kind: "reset-form"; email: string }
  | { kind: "expired" }
  | { kind: "invalid" }
  | { kind: "error" };

/** App de Firebase aparte de la del sitio: usa la apiKey que trae el enlace del correo. */
function authFor(apiKey: string): Auth {
  const name = "daury-auth-actions";
  const app = getApps().some((a) => a.name === name) ? getApp(name) : initializeApp({ apiKey }, name);
  return getAuth(app);
}

function failureState(error: unknown): State {
  const failure = actionFailure(error);
  if (failure === "expired") return { kind: "expired" };
  if (failure === "invalid") return { kind: "invalid" };
  return { kind: "error" };
}

export function EmailActionPage() {
  const searchParams = useSearchParams();
  const params = parseActionParams(searchParams.toString());
  const t = messages[params.lang];
  const [state, setState] = useState<State>(
    params.ok
      ? { kind: "loading" }
      : isVerifiedReturn(searchParams)
        ? { kind: "done", mode: "verifyEmail" }
        : { kind: "invalid" },
  );
  const started = useRef(false);

  const key = params.ok ? `${params.mode}:${params.oobCode}:${params.apiKey}` : "";
  useEffect(() => {
    if (!params.ok || started.current) return;
    started.current = true;
    const auth = authFor(params.apiKey);
    const { mode, oobCode } = params;
    const run = async (): Promise<State> => {
      if (mode === "resetPassword") return { kind: "reset-form", email: await verifyPasswordResetCode(auth, oobCode) };
      if (mode === "recoverEmail") await checkActionCode(auth, oobCode);
      await applyActionCode(auth, oobCode);
      return { kind: "done", mode };
    };
    run().then(setState, (error: unknown) => setState(failureState(error)));
    // `key` resume los parámetros; se procesa una sola vez por enlace.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Tras verificar, intenta abrir la app una vez.
  useEffect(() => {
    if (state.kind !== "done" || state.mode === "resetPassword") return;
    const timer = window.setTimeout(() => { window.location.href = APP_URL; }, AUTO_OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  const onReset = async (password: string) => {
    if (!params.ok) return null;
    try {
      await confirmPasswordReset(authFor(params.apiKey), params.oobCode, password);
      setState({ kind: "done", mode: "resetPassword" });
      return null;
    } catch (error) {
      const failure = actionFailure(error);
      if (failure === "weak-password") return t.reset.weak;
      setState(failureState(error));
      return null;
    }
  };

  return (
    <div lang={params.lang} className="flex min-h-svh flex-col bg-canvas font-sans text-ink">
      <header className="hidden px-10 py-7 md:block">
        <span className="font-display text-2xl font-bold tracking-[-0.03em] text-ink">Daury</span>
      </header>
      <main className="flex flex-1 items-stretch justify-center md:items-center md:px-10 md:pb-16">
        <div className="flex w-full max-w-5xl items-center justify-center gap-16">
          <section
            aria-labelledby="action-title"
            className="flex w-full flex-col px-6 pt-16 pb-8 md:max-w-xl md:rounded-[32px] md:bg-surface md:p-12 md:shadow-[0_24px_60px_-24px_rgba(15,16,29,0.25)]"
          >
            <div aria-live="polite" className="flex flex-1 flex-col items-center text-center md:items-start md:text-left">
              <Body state={state} t={t} onReset={onReset} />
            </div>
          </section>
          {state.kind === "done" && state.mode === "verifyEmail" && <Phone t={t} />}
        </div>
      </main>
    </div>
  );
}

const iconStyles = {
  success: "bg-[var(--green-soft)] text-[var(--green-deep)]",
  expired: "bg-[var(--amber-soft)] text-[var(--amber-ink)]",
  neutral: "bg-brand-soft text-brand",
} as const;

function StatusIcon({ tone }: { tone: keyof typeof iconStyles }) {
  const Icon = tone === "success" ? Check : tone === "expired" ? Clock : TriangleAlert;
  return (
    <div className={`mb-7 grid size-24 shrink-0 place-items-center rounded-full ${iconStyles[tone]}`}>
      <Icon size={44} strokeWidth={2.5} aria-hidden="true" />
    </div>
  );
}

const titleClass = "m-0 font-display text-[32px] leading-[1.05] font-extrabold tracking-[-0.04em] md:text-[44px]";
const textClass = "mt-4 mb-0 text-[17px] leading-relaxed text-ink-soft";
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand";

function Heading({ mobile, desktop }: { mobile: string; desktop?: string }) {
  if (!desktop || desktop === mobile) return <h1 id="action-title" className={titleClass}>{mobile}</h1>;
  return (
    <h1 id="action-title" className={titleClass}>
      <span className="md:hidden">{mobile}</span>
      <span className="hidden md:inline">{desktop}</span>
    </h1>
  );
}

function Text({ mobile, desktop }: { mobile: string; desktop?: string }) {
  if (!desktop || desktop === mobile) return <p className={textClass}>{mobile}</p>;
  return (
    <p className={textClass}>
      <span className="md:hidden">{mobile}</span>
      <span className="hidden md:inline">{desktop}</span>
    </p>
  );
}

function AppActions({ t }: { t: ActionMessages }) {
  return (
    <div className="mt-auto flex w-full flex-col items-center gap-4 pt-10 md:mt-8 md:items-start md:pt-0">
      <a
        href={APP_URL}
        className={`flex min-h-14 w-full items-center justify-center rounded-full bg-ink px-6 text-[17px] font-semibold text-white no-underline md:hidden ${focusRing}`}
      >
        {t.open}
      </a>
      <p className="m-0 text-[15px] text-ink-soft">
        <span className="md:hidden">{t.noApp} </span>
        <span className="hidden md:inline">{t.noAppDesktop} </span>
        <a href={DOWNLOAD_URL} className={`font-semibold text-brand underline underline-offset-4 ${focusRing}`}>
          <span className="md:hidden">{t.download}</span>
          <span className="hidden md:inline">{t.downloadDesktop}</span>
        </a>
      </p>
    </div>
  );
}

function Body({ state, t, onReset }: { state: State; t: ActionMessages; onReset: (p: string) => Promise<string | null> }) {
  switch (state.kind) {
    case "loading":
      return (
        <div role="status" className="flex flex-1 flex-col items-center justify-center gap-4 py-16 md:items-start">
          <Loader2 size={40} className="animate-spin text-brand motion-reduce:animate-none" aria-hidden="true" />
          <p className="m-0 text-[17px] text-ink-soft">{t.loading}</p>
        </div>
      );
    case "done": {
      const copy = t.done[state.mode];
      return (
        <>
          <StatusIcon tone="success" />
          <Heading mobile={copy.title} desktop={copy.titleDesktop} />
          <Text mobile={copy.body} desktop={copy.bodyDesktop} />
          <AppActions t={t} />
        </>
      );
    }
    case "reset-form":
      return <ResetForm email={state.email} t={t} onReset={onReset} />;
    case "expired":
      return (
        <>
          <StatusIcon tone="expired" />
          <Heading mobile={t.expired.title} />
          <Text mobile={t.expired.body} desktop={t.expired.bodyDesktop} />
          <AppActions t={t} />
        </>
      );
    case "invalid":
    case "error": {
      const copy = t[state.kind];
      return (
        <>
          <StatusIcon tone="neutral" />
          <Heading mobile={copy.title} />
          <Text mobile={copy.body} />
          <AppActions t={t} />
        </>
      );
    }
  }
}

function ResetForm({ email, t, onReset }: { email: string; t: ActionMessages; onReset: (p: string) => Promise<string | null> }) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = passwordProblem(password, confirmation);
    if (problem) return setError(t.reset[problem]);
    setError(null);
    setBusy(true);
    const message = await onReset(password);
    setBusy(false);
    if (message) setError(message);
  };

  const input = `min-h-13 w-full rounded-2xl border border-rule bg-surface px-4 text-[17px] text-ink ${focusRing}`;
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex w-full flex-1 flex-col text-left">
      <h1 id="action-title" className={titleClass}>{t.reset.title}</h1>
      <p className={textClass}>{t.reset.body} <strong className="break-all text-ink">{email}</strong></p>
      <label htmlFor="new-password" className="mt-8 mb-2 text-[15px] font-semibold">{t.reset.password}</label>
      <div className="relative">
        <input
          id="new-password" type={visible ? "text" : "password"} autoComplete="new-password" required
          minLength={MIN_PASSWORD_LENGTH} value={password} onChange={(e) => setPassword(e.target.value)}
          aria-describedby="password-hint" className={`${input} pr-14`}
        />
        <button
          type="button" onClick={() => setVisible((v) => !v)} aria-pressed={visible}
          aria-label={visible ? t.reset.hide : t.reset.show}
          className={`absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-ink-soft ${focusRing}`}
        >
          {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
      </div>
      <p id="password-hint" className="mt-2 mb-0 text-sm text-ink-soft">{t.reset.hint}</p>
      <label htmlFor="confirm-password" className="mt-5 mb-2 text-[15px] font-semibold">{t.reset.confirm}</label>
      <input
        id="confirm-password" type={visible ? "text" : "password"} autoComplete="new-password" required
        value={confirmation} onChange={(e) => setConfirmation(e.target.value)} className={input}
      />
      <p role="alert" className="mt-3 mb-0 min-h-6 text-sm font-semibold text-[var(--coral-deep)]">{error}</p>
      <button
        type="submit" disabled={busy}
        className={`mt-auto flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-[17px] font-semibold text-white disabled:opacity-70 md:mt-6 ${focusRing}`}
      >
        {busy && <Loader2 size={20} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
        {t.reset.submit}
      </button>
    </form>
  );
}

/** Ilustración del teléfono (solo escritorio): Daury ya entró en la app. */
function Phone({ t }: { t: ActionMessages }) {
  return (
    <div aria-hidden="true" className="hidden shrink-0 lg:block">
      <div className="h-[440px] w-[220px] rounded-[40px] bg-ink p-2.5 shadow-[0_24px_60px_-18px_rgba(15,16,29,0.35)]">
        <div className="flex h-full flex-col items-center rounded-[32px] bg-canvas px-5 pt-10 pb-6">
          <div className="mb-auto h-1.5 w-16 rounded-full bg-ink/15" />
          <Image src="/images/daury-mascot.svg" width={110} height={110} alt="" />
          <p className="mt-5 mb-auto font-display text-2xl font-extrabold tracking-[-0.03em] text-ink">{t.phoneDone}</p>
          <span className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">{t.phoneContinue}</span>
        </div>
      </div>
    </div>
  );
}
