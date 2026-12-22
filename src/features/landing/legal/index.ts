import type { Locale } from "@/i18n/config";
import type { LegalKey } from "@/lib/site";
import es from "./es";
import en from "./en";
import type { LegalDoc } from "./types";

/**
 * Los documentos legales existen en español (prevalece) y en inglés.
 * Los demás idiomas muestran la versión en inglés con un aviso.
 */
export function getLegalDoc(key: LegalKey, lang: Locale): { doc: LegalDoc; docLang: "es" | "en" } {
  const docLang = lang === "es" ? "es" : "en";
  return { doc: (docLang === "es" ? es : en)[key], docLang };
}

export type { LegalDoc, LegalBlock, LegalSection } from "./types";
