"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { askAssistant } from "@/features/landing/actions/assistant";

// Chat del asistente virtual (burbuja flotante). Sesiones propias de la landing: el bot las guarda
// separadas del chat web ("landing:<id>"). Solo se monta cuando DAURY_BOT_URL está configurada.
// En móvil (<640px) se abre a pantalla completa; en escritorio como panel flotante.

type Msg = { role: "user" | "bot"; text: string; error?: boolean; handoff?: boolean };

const AVATAR = "/images/brand/mascota/daury-atendiendo-avatar.gif";
const CONTACT = "info@daury.cloud";
const SID_KEY = "daury.assistant.sid";
const MSGS_KEY = "daury.assistant.msgs";
const TEASER_KEY = "daury.assistant.teaser";
const SUGGESTIONS = ["¿Qué es Daury?", "¿Cuánto cuesta?", "¿Funciona sin internet?", "Tengo una clínica"];

const store = {
  get(k: string, s: Storage | null = null) { try { return (s ?? localStorage).getItem(k); } catch { return null; } },
  set(k: string, v: string, s: Storage | null = null) { try { (s ?? localStorage).setItem(k, v); } catch {} },
};
const session = () => { try { return sessionStorage; } catch { return null; } };
const newId = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9-]/g, "").padEnd(16, "0").slice(0, 64);

// Sin emojis en el chat de la landing.
const stripEmoji = (t: string) => t.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]/gu, "").replace(/[ \t]+$/gm, "").replace(/ {2,}/g, " ");

// Texto del bot -> nodos seguros: *negrita*, listas con "- ", enlaces y correos.
function inline(s: string, key: string) {
  return s.split(/(\*\*[^*]+\*\*|\*[^*]+\*|https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g).map((p, i) => {
    const k = `${key}-${i}`;
    if (/^\*\*?[^*]+\*\*?$/.test(p)) return <strong key={k} className="font-semibold">{p.replace(/^\*+|\*+$/g, "")}</strong>;
    if (/^https?:\/\//.test(p)) return <a key={k} href={p} target="_blank" rel="noopener noreferrer" className="[color:var(--blue)] underline [overflow-wrap:anywhere]">{p.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>;
    if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(p)) return <a key={k} href={`mailto:${p}`} className="[color:var(--blue)] underline">{p}</a>;
    return p;
  });
}
function Rich({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) blocks.push(<ul key={`u${blocks.length}`} className="m-0 [padding:2px_0_0_18px] list-disc [&>li+li]:mt-[4px]">{list.map((l, i) => <li key={i}>{inline(l, `l${blocks.length}-${i}`)}</li>)}</ul>);
    list = [];
  };
  for (const raw of stripEmoji(text).split("\n")) {
    const line = raw.trim();
    const item = line.match(/^[-•*]\s+(.*)$/);
    if (item) { list.push(item[1]); continue; }
    flush();
    if (line) blocks.push(<p key={`p${blocks.length}`} className="m-0">{inline(line, `p${blocks.length}`)}</p>);
  }
  flush();
  return <div className="flex flex-col gap-[8px]">{blocks}</div>;
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  // "shown" mantiene el panel montado mientras corre la animación de cierre hacia la burbuja.
  const [shown, setShown] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const sid = useRef("");
  const loaded = useRef(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Burbuja "¿Tienes dudas?": aparece a los 4 s, una vez por sesión del navegador.
  useEffect(() => {
    if (store.get(TEASER_KEY, session())) return;
    const t = setTimeout(() => { if (!loaded.current) setTeaser(true); }, 4000);
    return () => clearTimeout(t);
  }, []);
  const hideTeaser = () => { setTeaser(false); store.set(TEASER_KEY, "1", session()); };

  // La sesión y la conversación guardada se cargan al abrir (evento del usuario), no al montar.
  function toggle() {
    hideTeaser();
    if (!loaded.current) {
      loaded.current = true;
      sid.current = store.get(SID_KEY) || newId();
      store.set(SID_KEY, sid.current);
      try { const saved = JSON.parse(store.get(MSGS_KEY) || "[]"); if (Array.isArray(saved)) setMsgs(saved.filter((m) => !m.error).slice(-30)); } catch {}
    }
    if (open) close();
    else { clearTimeout(closeTimer.current); setShown(true); setOpen(true); }
  }
  function close() {
    setOpen(false);
    clearTimeout(closeTimer.current);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    closeTimer.current = setTimeout(() => setShown(false), reduce ? 0 : 280);
  }
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (loaded.current) store.set(MSGS_KEY, JSON.stringify(msgs.filter((m) => !m.error).slice(-30)));
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  useEffect(() => {
    if (!open) return;
    // En móvil no se enfoca solo, para no abrir el teclado encima de las sugerencias.
    if (matchMedia("(min-width: 640px)").matches) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    // Bloquea el scroll de la página detrás del chat a pantalla completa (móvil).
    const mobile = matchMedia("(max-width: 639px)").matches;
    const prev = document.body.style.overflow;
    if (mobile) document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open]);

  // El cuadro de texto crece con el contenido (hasta ~5 líneas).
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input, open]);

  async function send(raw: string, retry = false) {
    const text = raw.trim();
    if (!text || busy) return;
    setMsgs((m) => (retry ? m.filter((x) => !x.error) : [...m, { role: "user", text }]));
    setInput("");
    setBusy(true);
    const r = await askAssistant(sid.current, text).catch(() => ({ ok: false as const, reply: "No me pude conectar. Revisa tu internet e intenta de nuevo." }));
    setMsgs((m) => [...m, { role: "bot", text: r.reply, error: !r.ok, handoff: r.ok && r.handoff }]);
    setBusy(false);
  }
  const onSubmit = (e: FormEvent) => { e.preventDefault(); send(input); };
  const reset = () => { sid.current = newId(); store.set(SID_KEY, sid.current); setMsgs([]); setInput(""); };
  const lastUser = [...msgs].reverse().find((m) => m.role === "user")?.text ?? "";
  const asked = new Set(msgs.filter((m) => m.role === "user").map((m) => m.text));
  const pending = SUGGESTIONS.filter((s) => !asked.has(s));
  const showFollowUps = !busy && msgs.length > 0 && msgs[msgs.length - 1].role === "bot" && !msgs[msgs.length - 1].error && pending.length > 0;

  return (
    <div className="l-assist font-sans">
      {shown && (
        <section
          role="dialog" aria-modal="false" aria-label="Asistente virtual de Daury" aria-hidden={!open || undefined}
          className={[
            "l-assist--panel fixed z-[160] motion-reduce:[animation:none] flex flex-col bg-[var(--surface)] overflow-hidden",
            // móvil: pantalla completa
            "inset-0 h-[100dvh] [padding-top:env(safe-area-inset-top)] [transform-origin:calc(100%_-_50px)_calc(100%_-_50px)]",
            open ? "[animation:l-assist-in_.42s_cubic-bezier(.2,.9,.25,1.04)_both]" : "pointer-events-none [animation:l-assist-out_.28s_cubic-bezier(.5,0,.75,0)_both]",
            // escritorio: panel flotante
            "sm:inset-auto sm:right-[24px] sm:bottom-[108px] sm:w-[400px] sm:h-[min(640px,calc(100dvh-140px))] sm:rounded-[28px] sm:[padding-top:0]",
            "sm:[box-shadow:0_30px_80px_-20px_rgba(15,16,29,.35),0_0_0_1px_var(--rule)] sm:[transform-origin:calc(100%_-_34px)_calc(100%_+_50px)]",
          ].join(" ")}
        >
          <header className="flex items-center gap-[12px] [padding:14px_10px_14px_16px] text-white bg-[linear-gradient(135deg,var(--blue)_0%,var(--blue-deep)_100%)]">
            {msgs.length > 0 && <span className="relative flex-none">
              <Image unoptimized src={AVATAR} alt="" width={46} height={46} className="w-[46px] h-[46px] rounded-full bg-[#e3ebff] [box-shadow:0_0_0_2px_rgba(255,255,255,.35)]" />
              <span className="absolute right-[0px] bottom-[1px] w-[12px] h-[12px] rounded-full bg-[#3ddc84] [box-shadow:0_0_0_2px_var(--blue-deep)]" aria-hidden />
            </span>}
            <div className="flex-1 min-w-0">
              <p className="m-0 font-display font-bold text-[17px] tracking-[-.02em] leading-[1.15]">Asistente de Daury</p>
              <p className="m-0 mt-[2px] text-[12.5px] opacity-85">En línea · responde en segundos</p>
            </div>
            {msgs.length > 0 && (
              <IconBtn onClick={reset} label="Nueva conversación">
                <path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" />
              </IconBtn>
            )}
            <IconBtn onClick={close} label="Cerrar chat">
              <path d="M6 6l12 12M18 6L6 18" />
            </IconBtn>
          </header>

          <div ref={logRef} aria-live="polite" className="flex-1 overflow-y-auto [padding:18px_14px_8px] flex flex-col gap-[12px] [overscroll-behavior:contain] bg-[var(--bg)]">
            {msgs.length === 0 ? (
              <div className="flex flex-col items-center text-center [padding:8px_6px_4px] [animation:landing-pop_.45s_var(--spring)_both]">
                <Image unoptimized src={AVATAR} alt="" width={112} height={112} className="w-[112px] h-[112px] rounded-full bg-[#e3ebff] [box-shadow:0_10px_30px_-10px_rgba(35,88,232,.45)]" />
                <p className="m-0 mt-[14px] font-display font-bold text-[21px] tracking-[-.02em] text-ink">¡Hola! Soy Daury</p>
                <p className="m-0 mt-[6px] max-w-[290px] text-[14.5px] leading-[1.45] text-[var(--ink-soft)]">Te ayudo a conocer la app, los planes y cómo empezar. ¿Qué te gustaría saber?</p>
                <div className="grid grid-cols-2 gap-[8px] w-full mt-[18px]">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} type="button" onClick={() => send(s)}
                      className="flex items-center text-left [padding:12px_14px] min-h-[56px] rounded-[16px] bg-[var(--surface)] [border:1px_solid_var(--rule)] text-[14px] font-semibold leading-[1.25] text-ink cursor-pointer [transition:border-color_.15s,transform_.15s] [&:hover]:[border-color:var(--blue)] [&:active]:[transform:scale(.97)]">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              msgs.map((m, i) => (
                <Bubble key={i} role={m.role} tail={i === msgs.length - 1 || msgs[i + 1].role !== m.role}>
                  {m.role === "bot" ? <Rich text={m.text} /> : m.text}
                  {m.error && i === msgs.length - 1 && !busy && (
                    <button type="button" onClick={() => send(lastUser, true)} className="mt-[10px] inline-flex items-center gap-[6px] [padding:7px_12px] rounded-full bg-[var(--surface)] [border:1px_solid_var(--rule)] text-[13px] font-semibold [color:var(--blue)] cursor-pointer">
                      Reintentar
                    </button>
                  )}
                  {m.handoff && (
                    <a href={`mailto:${CONTACT}`} className="mt-[10px] flex items-center justify-center gap-[6px] [padding:9px_12px] rounded-[12px] bg-brand [color:#fff] text-[13.5px] font-semibold no-underline">
                      Escribir al equipo
                    </a>
                  )}
                </Bubble>
              ))
            )}
            {busy && (
              <Bubble role="bot" tail>
                <span className="inline-flex items-center gap-[5px] [padding:5px_2px]" role="status" aria-label="Daury está escribiendo">
                  {[0, 0.18, 0.36].map((d) => <i key={d} className="w-[7px] h-[7px] rounded-full bg-[var(--ink-mute)] [animation:l-assist-dot_1s_ease-in-out_infinite]" style={{ animationDelay: `${d}s` }} />)}
                </span>
              </Bubble>
            )}
            {showFollowUps && (
              <div className="flex flex-wrap gap-[6px]">
                {pending.slice(0, 3).map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="[padding:7px_12px] rounded-full bg-[var(--surface)] [border:1px_solid_var(--rule)] text-[13px] font-medium text-ink cursor-pointer [&:hover]:[border-color:var(--blue)] [&:hover]:[color:var(--blue)]">
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={onSubmit} className="[padding:10px_12px_max(10px,env(safe-area-inset-bottom))] bg-[var(--surface)] [border-top:1px_solid_var(--rule)]">
            <div className="flex items-end gap-[8px] [padding:5px_5px_5px_16px] rounded-[24px] bg-[var(--bg)] [border:1px_solid_var(--rule)] [transition:border-color_.15s] [&:focus-within]:[border-color:var(--blue)]">
              <textarea
                ref={inputRef} rows={1} maxLength={800} value={input} placeholder="Escribe tu pregunta…" aria-label="Tu pregunta"
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input); } }}
                className="flex-1 min-h-[38px] max-h-[120px] [padding:9px_0] [border:0] [outline:0] resize-none bg-transparent text-[16px] leading-[1.3] text-ink font-sans"
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Enviar" className="grid place-items-center w-[38px] h-[38px] flex-none rounded-full [border:0] bg-brand [color:#fff] cursor-pointer [transition:opacity_.15s,transform_.15s] [&:not(:disabled):active]:[transform:scale(.92)] [&:disabled]:opacity-35 [&:disabled]:cursor-not-allowed">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M5 12l7-7 7 7" /></svg>
              </button>
            </div>
            <p className="m-0 mt-[7px] text-center text-[11px] leading-[1.35] text-[var(--ink-mute)]">Asistente automático, puede equivocarse. No da consejo médico; en una emergencia llama al 911.</p>
          </form>
        </section>
      )}

      <div className={`fixed z-[150] right-[max(16px,env(safe-area-inset-right))] bottom-[max(16px,env(safe-area-inset-bottom))] sm:right-[24px] sm:bottom-[24px] flex items-end gap-[10px] ${open ? "max-sm:hidden" : ""}`}>
        {teaser && !open && (
          <div className="relative [padding:10px_34px_10px_14px] rounded-[16px] rounded-br-[4px] bg-[var(--surface)] [box-shadow:0_10px_30px_-8px_rgba(15,16,29,.25),0_0_0_1px_var(--rule)] [animation:landing-pop_.45s_var(--spring)_both] [transform-origin:bottom_right] mb-[10px] max-w-[220px]">
            <button type="button" onClick={toggle} className="text-left [border:0] p-0 bg-transparent cursor-pointer font-sans">
              <span className="block text-[14px] font-bold text-ink">¿Tienes dudas?</span>
              <span className="block text-[13px] text-[var(--ink-soft)]">Pregúntame sobre Daury</span>
            </button>
            <button type="button" onClick={hideTeaser} aria-label="Ocultar mensaje" className="absolute top-[6px] right-[6px] grid place-items-center w-[24px] h-[24px] rounded-full [border:0] bg-transparent text-[var(--ink-mute)] cursor-pointer [&:hover]:bg-[var(--soft)]">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        )}
        <button
          type="button" onClick={toggle} aria-expanded={open} aria-label={open ? "Cerrar asistente" : "Abrir asistente de Daury"}
          className="l-assist--fab relative grid place-items-center w-[68px] h-[68px] flex-none rounded-full [border:0] p-0 bg-[#e3ebff] cursor-pointer [box-shadow:0_10px_30px_rgba(35,88,232,.35),0_0_0_3px_#fff] [transition:transform_.3s_var(--spring)] [&:hover]:[transform:scale(1.06)] [&:active]:[transform:scale(.96)]"
        >
          {open ? (
            <svg key="x" className="[animation:l-assist-icon_.35s_var(--spring)_both]" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2.4" strokeLinecap="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
          ) : (
            <Image key="a" unoptimized priority src={AVATAR} alt="" width={68} height={68} className={`w-full h-full rounded-full ${shown ? "[animation:l-assist-icon_.4s_var(--spring)_both]" : ""}`} />
          )}
        </button>
      </div>
    </div>
  );
}

function IconBtn({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="grid place-items-center w-[38px] h-[38px] flex-none rounded-full [border:0] bg-transparent text-white cursor-pointer [&:hover]:bg-[rgba(255,255,255,.16)]">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
    </button>
  );
}

function Bubble({ role, tail, children }: { role: "user" | "bot"; tail?: boolean; children: React.ReactNode }) {
  if (role === "user")
    return <div className={`self-end max-w-[82%] [padding:10px_14px] rounded-[20px] ${tail ? "rounded-br-[6px]" : ""} bg-brand [color:#fff] text-[15px] leading-[1.45] whitespace-pre-wrap [overflow-wrap:anywhere] [animation:l-assist-up_.25s_var(--ease)_both]`}>{children}</div>;
  return (
    <div className="max-w-[90%] [animation:l-assist-up_.25s_var(--ease)_both]">
      <div className={`[padding:11px_14px] rounded-[20px] ${tail ? "rounded-bl-[6px]" : ""} bg-[var(--surface)] [box-shadow:0_1px_2px_rgba(15,16,29,.06),0_0_0_1px_var(--rule)] text-ink text-[15px] leading-[1.5] [overflow-wrap:anywhere]`}>{children}</div>
    </div>
  );
}
