"use server";

import { headers } from "next/headers";

// Asistente virtual de Daury. La lógica y la base de conocimiento viven en el bot (instancia propia);
// la landing solo le reenvía el mensaje por HTTP, de servidor a servidor, con una llave secreta.
//   DAURY_BOT_URL  URL base del bot, p. ej. https://bot.daury.cloud
//   DAURY_BOT_KEY  misma llave que LANDING_API_KEY en el .env del bot
// Si faltan, el widget no se muestra (ver layout) y esta acción responde con un aviso.

export type AssistantReply = { ok: true; reply: string; handoff: boolean } | { ok: false; reply: string };

const SESSION_RE = /^[A-Za-z0-9-]{16,64}$/;
const MAX_MESSAGE = 800;
const TIMEOUT_MS = 35_000;
const FALLBACK = "Ahora mismo no puedo responderte. Intenta de nuevo en un momento o escríbenos a info@daury.cloud 🙏";

export async function askAssistant(sessionId: string, message: string): Promise<AssistantReply> {
  const base = process.env.DAURY_BOT_URL?.replace(/\/$/, "");
  const key = process.env.DAURY_BOT_KEY;
  if (!base || !key) return { ok: false, reply: FALLBACK };

  // Las Server Actions aceptan POST directos: se valida todo aquí, no solo en el cliente.
  if (typeof sessionId !== "string" || !SESSION_RE.test(sessionId)) return { ok: false, reply: FALLBACK };
  const text = typeof message === "string" ? message.trim().slice(0, MAX_MESSAGE) : "";
  if (!text) return { ok: false, reply: "Escribe tu pregunta y con gusto te ayudo." };

  const h = await headers();
  const clientIp = (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "").split(",")[0].trim().slice(0, 64);

  try {
    const res = await fetch(`${base}/api/v1/chat`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ sessionId, message: text, clientIp }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = (await res.json().catch(() => ({}))) as { reply?: unknown; handoff?: unknown };
    const reply = typeof data.reply === "string" && data.reply ? data.reply : null;
    if (!reply) {
      console.error("[assistant] respuesta inesperada del bot:", res.status);
      return { ok: false, reply: FALLBACK };
    }
    return { ok: true, reply, handoff: data.handoff === true };
  } catch (error) {
    console.error("[assistant] no se pudo contactar al bot:", error instanceof Error ? error.message : error);
    return { ok: false, reply: FALLBACK };
  }
}
