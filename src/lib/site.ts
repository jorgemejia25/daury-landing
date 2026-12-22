export const site = {
  name: "Daury",
  /** Dominio oficial: el mismo en D-U-N-S, App Store, Google Play y correos. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://daury.cloud").replace(/\/$/, ""),
  email: "info@daury.cloud",
  /** Teléfono de contacto: `display` para mostrar, `href` para enlaces tel:. */
  phone: { display: "+502 3157 3100", href: "tel:+50231573100" },
  /** Sede. Al constituir la S.E., agregar aquí la razón social y la dirección completa. */
  address: { locality: "Guatemala", region: "Guatemala", country: "GT" },
  /** Fondo de la página (debe coincidir con --bg en styles/tokens.css). */
  themeColor: "#F3F1EC",
  /** Azul de marca (--blue). */
  brandColor: "#2358E8",
} as const;

/** Páginas del sitio. `path` se agrega después del idioma: /es, /es/about… */
export const pages = [
  { path: "", key: "home" },
  { path: "/about", key: "about" },
  { path: "/pricing", key: "plans" },
  { path: "/contact", key: "contact" },
] as const;

/** Documentos legales (enlazados en el pie y en el sitemap). */
export const legalPages = [
  { path: "/privacy", key: "privacy" },
  { path: "/terms", key: "terms" },
] as const;
export type LegalKey = (typeof legalPages)[number]["key"];

/** "Guatemala, Guatemala": ciudad y país de la sede. */
export const addressLine = `${site.address.locality}, ${site.address.region}`;

export const ROLES = ["family", "center", "professional"] as const;
export type Role = (typeof ROLES)[number];

/** Precios fijos (los textos van en los diccionarios). */
export const prices = { plus: "7.99", business: "116" } as const;
