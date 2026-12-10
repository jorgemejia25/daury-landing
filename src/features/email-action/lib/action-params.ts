export const actionModes = ["verifyEmail", "resetPassword", "recoverEmail", "verifyAndChangeEmail"] as const;
export type ActionMode = (typeof actionModes)[number];
export type ActionLang = "es" | "en";

export type ActionParams =
  | { ok: true; mode: ActionMode; oobCode: string; apiKey: string; lang: ActionLang }
  | { ok: false; lang: ActionLang };

/** Idioma de la página: `lang` de Firebase (p. ej. "en", "es-419"); español por defecto. */
export function actionLang(raw: string | null | undefined): ActionLang {
  return raw?.toLowerCase().startsWith("en") ? "en" : "es";
}

/** Lee los parámetros que Firebase Auth agrega al enlace de acción del correo. */
export function parseActionParams(search: string | URLSearchParams): ActionParams {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const lang = actionLang(params.get("lang"));
  const mode = params.get("mode");
  const oobCode = params.get("oobCode")?.trim();
  const apiKey = params.get("apiKey")?.trim();
  if (!mode || !(actionModes as readonly string[]).includes(mode) || !oobCode || !apiKey) return { ok: false, lang };
  return { ok: true, mode: mode as ActionMode, oobCode, apiKey, lang };
}

/**
 * Regreso desde la página de Firebase: la app manda `?listo=1` como continueUrl.
 * Firebase ya verificó el correo; solo falta mostrar "Listo" y abrir la app.
 */
export function isVerifiedReturn(search: string | URLSearchParams): boolean {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  return params.get("listo") === "1" && !params.get("oobCode");
}

export type ActionFailure = "expired" | "invalid" | "weak-password" | "network" | "unknown";

/** Traduce los códigos de error de Firebase Auth a los estados que muestra la página. */
export function actionFailure(error: unknown): ActionFailure {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  switch (code) {
    case "auth/expired-action-code":
    case "auth/invalid-action-code":
    case "auth/user-disabled":
    case "auth/user-not-found":
      return "expired";
    case "auth/invalid-api-key":
    case "auth/argument-error":
    case "auth/missing-action-code":
      return "invalid";
    case "auth/weak-password":
      return "weak-password";
    case "auth/network-request-failed":
    case "auth/too-many-requests":
      return "network";
    default:
      return "unknown";
  }
}

export const MIN_PASSWORD_LENGTH = 8;

export function passwordProblem(password: string, confirmation: string): "short" | "mismatch" | null {
  if (password.length < MIN_PASSWORD_LENGTH) return "short";
  if (password !== confirmation) return "mismatch";
  return null;
}
