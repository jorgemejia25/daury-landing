import { Icon } from "@/ui/atoms/Icon";
import { getLegalDoc, type LegalBlock } from "@/features/landing/legal";
import { addressLine, site, type LegalKey } from "@/lib/site";
import type { SectionProps } from "./types";

function Blocks({ blocks }: { blocks: readonly LegalBlock[] }) {
  return blocks.map((block, i) =>
    typeof block === "string" ? (
      <p key={i} className={"m-0"}>
        {block}
      </p>
    ) : (
      <ul key={i} className={"m-0 flex flex-col gap-[8px] [padding:0_0_0_22px] [&_li::marker]:[color:var(--blue)]"}>
        {block.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    ),
  );
}

/** Política de privacidad o términos de servicio. */
export function LegalSection({ t, lang, doc: key }: SectionProps & { doc: LegalKey }) {
  const { doc, docLang } = getLegalDoc(key, lang);
  const meta = t.pages[key];
  const updated = new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(new Date(doc.updated));

  return (
    <section className={"l-legal [padding:calc(var(--header-h)_+_clamp(48px,_7vw,_96px))_var(--gutter)_var(--pad-y)]"} aria-labelledby="legal-title">
      <div className={"l-container w-full max-w-[1240px] [margin:0_auto] grid [grid-template-columns:280px_minmax(0,_1fr)] [align-items:start] [gap:clamp(40px,_6vw,_88px)] max-[960.02px]:[grid-template-columns:1fr]"}>
        <header className={"flex flex-col gap-[20px] sticky [top:calc(var(--header-h)_+_32px)] max-[960.02px]:static"}>
          <span className={"l-eyebrow inline-flex items-center self-start [padding:8px_14px] rounded-full bg-surface [color:var(--ink-2)] text-[14px] font-semibold tracking-[-.005em] leading-[1]"}>{t.legal.eyebrow}</span>
          <h1 id="legal-title" className={"m-0 font-display text-[clamp(36px,_4.2vw,_56px)] font-semibold tracking-[-.05em] leading-[.98] text-balance [hyphens:auto] [overflow-wrap:anywhere]"}>
            {meta.title}
          </h1>
          <p className={"m-0 text-[15px] [color:var(--muted)]"}>
            {t.legal.updated}: <time dateTime={doc.updated}>{updated}</time>
          </p>
          <nav aria-label={t.legal.toc} className={"flex flex-col gap-[8px] max-[960.02px]:hidden [&_a]:text-[15px] [&_a]:leading-[1.35] [&_a]:[color:var(--ink-2)] [&_a]:no-underline [&_a:hover]:text-brand"}>
            <b className={"text-[14px] [color:var(--muted)]"}>{t.legal.toc}</b>
            {doc.sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} lang={docLang}>
                {s.title}
              </a>
            ))}
          </nav>
        </header>

        <article lang={docLang} className={"flex flex-col gap-[clamp(28px,_3vw,_40px)] [padding:clamp(28px,_4vw,_56px)] rounded-[24px] bg-surface text-[17px] leading-[1.65] [color:var(--ink-2)]"}>
          {t.legal.languageNote ? (
            <p lang={lang} className={"m-0 [padding:14px_18px] rounded-[16px] [background:var(--blue-50)] text-[15px] text-ink"}>
              {t.legal.languageNote}
            </p>
          ) : null}
          <div className={"flex flex-col gap-[16px] text-[clamp(18px,_1.5vw,_20px)] text-ink"}>
            <Blocks blocks={doc.intro} />
          </div>
          {doc.sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className={"flex flex-col gap-[14px] [scroll-margin-top:calc(var(--header-h)_+_24px)]"}>
              <h2 id={`${s.id}-title`} className={"m-0 font-display text-[clamp(22px,_2vw,_26px)] font-semibold tracking-[-.03em] leading-[1.2] text-ink"}>
                {s.title}
              </h2>
              <Blocks blocks={s.body} />
            </section>
          ))}
          <address className={"not-italic flex flex-wrap gap-[10px] pt-[8px] [&_a]:inline-flex [&_a]:items-center [&_a]:gap-[8px] [&_a]:[padding:10px_16px] [&_a]:rounded-full [&_a]:bg-canvas [&_a]:text-ink [&_a]:font-semibold [&_a]:no-underline [&_a:hover]:text-brand"}>
            <a href={`mailto:${site.email}`}>
              <Icon name="mail" size={20} />
              {site.email}
            </a>
            <a href={site.phone.href}>{site.phone.display}</a>
            <span className={"inline-flex items-center [padding:10px_16px] font-semibold text-ink"}>{addressLine}</span>
          </address>
        </article>
      </div>
    </section>
  );
}
