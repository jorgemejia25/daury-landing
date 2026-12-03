"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { askAssistant } from "@/features/landing/actions/assistant";

// Chat del asistente virtual (burbuja flotante). Sesiones propias de la landing: el bot las guarda
// separadas del chat web ("landing:<id>"). Solo se monta cuando DAURY_BOT_URL está configurada.

type Msg = { role: "user" | "bot"; text: string };

const AVATAR = "/images/brand/mascota/daury-atendiendo-avatar.gif";
const SID_KEY = "daury.assistant.sid";
const MSGS_KEY = "daury.assistant.msgs";
const GREETING = "¡Hola! Soy el asistente virtual de Daury 👋 Pregúntame qué es Daury, cómo funciona o qué incluye cada plan.";
const SUGGESTIONS = ["¿Qué es Daury?", "¿Cuánto cuesta?", "¿Funciona sin internet?", "Tengo una clínica"];

const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch {} },
};
const newId = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9-]/g, "").padEnd(16, "0").slice(0, 64);

// Texto del bot -> nodos seguros: solo *negrita* y listas con "- "
function Rich({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  const inline = (s: string) => s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((p, i) =>
    /^\*\*?[^*]+\*\*?$/.test(p) ? <strong key={i} className="font-semibold">{p.replace(/^\*+|\*+$/g, "")}</strong> : p);
  const flush = () => {
    if (list.length) blocks.push(<ul key={`u${blocks.length}`} className="m-0 [padding:4px_0_0_18px] list-disc">{list.map((l, i) => <li key={i}>{inline(l)}</li>)}</ul>);
    list = [];
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const item = line.match(/^[-•*]\s+(.*)$/);
    if (item) { list.push(item[1]); continue; }
    flush();
    if (line) blocks.push(<p key={`p${blocks.length}`} className="m-0 [&+p]:mt-[8px]">{inline(line)}</p>);
  }
  flush();
  return <>{blocks}</>;
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const sid = useRef("");
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const loaded = useRef(false);
  // La sesión y la conversación guardada se cargan al abrir (evento del usuario), no al montar.
  function toggle() {
    if (!loaded.current) {
      loaded.current = true;
      sid.current = store.get(SID_KEY) || newId();
      store.set(SID_KEY, sid.current);
      try { const saved = JSON.parse(store.get(MSGS_KEY) || "[]"); if (Array.isArray(saved)) setMsgs(saved.slice(-30)); } catch {}
    }
    setOpen((o) => !o);
  }
  useEffect(() => { if (loaded.current) store.set(MSGS_KEY, JSON.stringify(msgs.slice(-30))); logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy]);
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  async function send(text: string) {
    text = text.trim();
    if (!text || busy) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    setBusy(true);
    const r = await askAssistant(sid.current, text).catch(() => ({ ok: false as const, reply: "No me pude conectar. Revisa tu internet e intenta de nuevo." }));
    setMsgs((m) => [...m, { role: "bot", text: r.reply }]);
    setBusy(false);
  }
  const onSubmit = (e: FormEvent) => { e.preventDefault(); send(input); };
  const reset = () => { sid.current = newId(); store.set(SID_KEY, sid.current); setMsgs([]); inputRef.current?.focus(); };

  return (
    <div className="l-assist fixed z-[150] right-[max(16px,env(safe-area-inset-right))] bottom-[max(16px,env(safe-area-inset-bottom))] flex flex-col items-end gap-[12px] font-sans">
      {open && (
        <section
          role="dialog" aria-label="Asistente virtual de Daury"
          className="l-assist--panel flex flex-col w-[min(380px,calc(100vw-32px))] h-[min(600px,calc(100dvh-110px))] rounded-[24px] bg-[var(--surface)] [box-shadow:0_24px_60px_rgba(15,16,29,.18),0_0_0_1px_var(--rule)] overflow-hidden [animation:landing-pop_.35s_var(--spring)_both] [transform-origin:bottom_right]"
        >
          <header className="flex items-center gap-[12px] [padding:12px_12px_12px_14px] [border-bottom:1px_solid_var(--rule)] bg-[var(--bg)]">
            <Image unoptimized src={AVATAR} alt="" width={44} height={44} className="w-[44px] h-[44px] rounded-full bg-[#e3ebff]" />
            <div className="flex-1 min-w-0">
              <p className="m-0 font-display font-bold text-[17px] tracking-[-.02em] leading-[1.1] text-ink">Asistente de Daury</p>
              <p className="m-0 mt-[2px] text-[12.5px] text-[var(--ink-soft)] flex items-center gap-[6px]">
                <span className="w-[7px] h-[7px] rounded-full bg-[var(--green)]" aria-hidden /> Responde al instante
              </p>
            </div>
            <button type="button" onClick={reset} className="h-[34px] [padding:0_12px] rounded-full [border:1px_solid_var(--rule-strong)] bg-[var(--surface)] text-[13px] font-semibold text-ink cursor-pointer [&:hover]:bg-[var(--soft)]">Nuevo</button>
            <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar chat" className="grid place-items-center w-[34px] h-[34px] rounded-full [border:0] bg-transparent text-ink cursor-pointer [&:hover]:bg-[var(--soft)]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </header>

          <div ref={logRef} aria-live="polite" className="flex-1 overflow-y-auto [padding:16px_14px] flex flex-col gap-[10px] [overscroll-behavior:contain]">
            <Bubble role="bot"><Rich text={GREETING} /></Bubble>
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-[8px] pl-[38px]">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="[padding:8px_12px] rounded-full [border:1px_solid_var(--rule-strong)] bg-[var(--surface)] text-[13.5px] font-medium text-ink cursor-pointer [&:hover]:[border-color:var(--blue)] [&:hover]:text-[var(--blue)]">{s}</button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => <Bubble key={i} role={m.role}>{m.role === "bot" ? <Rich text={m.text} /> : m.text}</Bubble>)}
            {busy && (
              <Bubble role="bot">
                <span className="inline-flex gap-[5px] [padding:4px_2px]" aria-label="Escribiendo">
                  {[0, 0.15, 0.3].map((d) => <i key={d} className="w-[7px] h-[7px] rounded-full bg-[var(--ink-mute)] [animation:landing-pfloat_.6s_ease-in-out_infinite_alternate]" style={{ animationDelay: `${d}s` }} />)}
                </span>
              </Bubble>
            )}
          </div>

          <form onSubmit={onSubmit} className="[padding:10px_12px_8px] [border-top:1px_solid_var(--rule)]">
            <div className="flex items-end gap-[8px] [padding:6px_6px_6px_14px] rounded-[22px] bg-[var(--bg)] [box-shadow:inset_0_0_0_1px_var(--rule)]">
              <textarea
                ref={inputRef} rows={1} maxLength={800} value={input} placeholder="Escribe tu pregunta…" aria-label="Tu pregunta"
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input); } }}
                className="flex-1 min-h-[36px] max-h-[120px] [padding:8px_0] [border:0] [outline:0] resize-none bg-transparent text-[16px] leading-[1.35] text-ink font-sans"
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Enviar" className="grid place-items-center w-[38px] h-[38px] flex-none rounded-full [border:0] bg-brand [color:#fff] cursor-pointer [&:disabled]:opacity-40 [&:disabled]:cursor-not-allowed">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M5 12l7-7 7 7" /></svg>
              </button>
            </div>
            <p className="m-0 mt-[6px] text-center text-[11.5px] text-[var(--ink-soft)]">Asistente automático. No da consejo médico; en una emergencia llama al 911.</p>
          </form>
        </section>
      )}

      <button
        type="button" onClick={toggle} aria-expanded={open} aria-label={open ? "Cerrar asistente" : "Abrir asistente de Daury"}
        className="l-assist--fab group relative grid place-items-center w-[68px] h-[68px] rounded-full [border:0] p-0 bg-[#e3ebff] cursor-pointer [box-shadow:0_10px_30px_rgba(35,88,232,.35),0_0_0_3px_#fff] [transition:transform_.3s_var(--spring)] [&:hover]:[transform:scale(1.06)] [&:active]:[transform:scale(.96)]"
      >
        <Image unoptimized priority src={AVATAR} alt="" width={68} height={68} className="w-full h-full rounded-full" />
        {!open && msgs.length === 0 && (
          <span className="absolute right-[76px] bottom-[14px] whitespace-nowrap [padding:8px_12px] rounded-[14px] rounded-br-[4px] bg-[var(--surface)] text-[13.5px] font-semibold text-ink [box-shadow:0_6px_20px_rgba(15,16,29,.12),0_0_0_1px_var(--rule)] [animation:landing-pop_.5s_var(--spring)_1.2s_both] max-[420px]:hidden">
            ¿Tienes dudas? ¡Pregúntame!
          </span>
        )}
      </button>
    </div>
  );
}

function Bubble({ role, children }: { role: "user" | "bot"; children: React.ReactNode }) {
  if (role === "user")
    return <div className="self-end max-w-[85%] [padding:10px_14px] rounded-[18px] rounded-br-[6px] bg-brand [color:#fff] text-[15px] leading-[1.45] whitespace-pre-wrap [overflow-wrap:anywhere]">{children}</div>;
  return (
    <div className="flex items-end gap-[8px] max-w-[92%]">
      <Image unoptimized src={AVATAR} alt="" width={30} height={30} className="w-[30px] h-[30px] flex-none rounded-full bg-[#e3ebff]" />
      <div className="[padding:10px_14px] rounded-[18px] rounded-bl-[6px] bg-[var(--bg)] text-ink text-[15px] leading-[1.45] [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}
