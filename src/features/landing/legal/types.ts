/** Un bloque es un párrafo (string) o una lista de viñetas (string[]). */
export type LegalBlock = string | readonly string[];

export type LegalSection = { id: string; title: string; body: readonly LegalBlock[] };

export type LegalDoc = {
  /** Fecha ISO de la última actualización. */
  updated: string;
  intro: readonly LegalBlock[];
  sections: readonly LegalSection[];
};

export type LegalDocs = { privacy: LegalDoc; terms: LegalDoc };
