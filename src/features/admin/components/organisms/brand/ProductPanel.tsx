import type { ReactNode } from "react";
import { Activity, CalendarDays, UserRound, Users } from "lucide-react";
import {
  appButtons,
  buttonSizes,
  characters,
  contrastPairs,
  moods,
  radii,
  screenType,
  shadows,
  spacing,
  tones,
  verdictLabel,
  type ContrastVerdict,
} from "@/features/admin/lib/brand";
import { appTonesPrompt, cssTokensPrompt, devContextPrompt } from "@/features/admin/lib/brand-prompts";
import { AiKit, BrandCard, BrandImage, BrandSection, Bullets, Checklist, Kit, PromptBlock } from "./BrandParts";
import styles from "./BrandGuide.styles";

const CAST = "/images/brand/personajes";

const verdictTone: Record<ContrastVerdict, string> = { ok: "green", warn: "amber", bad: "coral" };

/** Leading block of a list row: a time, a date or an initials avatar, never a character. */
type RowLead = { kind: "time"; text: string } | { kind: "date"; day: string; date: string } | { kind: "avatar"; initial: string };

const listRows: { title: string; text: string; chip: string; tone: (typeof tones)[number]; lead: RowLead }[] = [
  { title: "Losartán 50 mg", text: "Con el desayuno", chip: "Ahora", tone: tones[0], lead: { kind: "time", text: "08:00" } },
  { title: "Caminata corta", text: "La registró Ana a las 07:30", chip: "Hecho", tone: tones[1], lead: { kind: "avatar", initial: "A" } },
  { title: "Cita de control", text: "10:00 · Dra. Pérez", chip: "Aviso", tone: tones[4], lead: { kind: "date", day: "Jue", date: "14" } },
];

const navTabs = [
  { label: "Hoy", icon: CalendarDays, active: true },
  { label: "Salud", icon: Activity },
  { label: "Familia", icon: Users },
  { label: "Perfil", icon: UserRound },
];

function Hex({ hex }: { hex: string }) {
  return (
    <td>
      <span className={styles.dot} style={{ background: hex }} aria-hidden="true" />
      <span className={styles.mono}>{hex}</span>
    </td>
  );
}

function Lead({ lead }: { lead: RowLead }): ReactNode {
  if (lead.kind === "time") {
    return <span className={styles.leadTile} style={{ background: "#EAF0FE", color: "#1740A8" }}>{lead.text}</span>;
  }
  if (lead.kind === "date") {
    return (
      <span className={`${styles.leadTile} ${styles.leadDate}`} style={{ background: "#F7EFE0", color: "#8A5E1A" }}>
        <small>{lead.day}</small>
        {lead.date}
      </span>
    );
  }
  return <span className={styles.leadAvatar}>{lead.initial}</span>;
}

/** Pestaña Producto: tonos, tipografía, superficies, componentes, ritmo, personajes, contraste y Kit IA. */
export function ProductPanel() {
  return (
    <>
      <BrandSection
        id="tonos"
        eyebrow="Producto"
        title="Tonos"
        lede="Cada tono tiene cinco valores con un trabajo fijo. Así el texto siempre cumple el contraste y los gráficos conservan el color vivo."
      >
        <div className={styles.card}>
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Tono</th><th scope="col">soft · fondo</th><th scope="col">color · gráfico</th><th scope="col">ink · texto</th><th scope="col">solid · punto</th><th scope="col">fill · sólido con texto</th>
                </tr>
              </thead>
              <tbody>
                {tones.map((tone) => (
                  <tr key={tone.id}>
                    <td><b>{tone.name}</b> <span className={`${styles.mono} ${styles.small}`}>{tone.id}</span></td>
                    <Hex hex={tone.soft} />
                    <Hex hex={tone.color} />
                    <Hex hex={tone.ink} />
                    <Hex hex={tone.solid} />
                    <Hex hex={tone.fill} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </BrandSection>

      <BrandSection
        id="tipografia-pantalla"
        eyebrow="Producto"
        title="Tipografía en pantalla"
        lede="Títulos de pantalla y cifras en Bricolage ExtraBold, apretados y grandes. Todo lo demás en Geist: los títulos de sección son pequeños para que mande el contenido."
      >
        <div className={styles.card}>
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr><th scope="col">Estilo</th><th scope="col">Token</th><th scope="col">Fuente</th><th scope="col">Tamaño / interlineado</th><th scope="col">Espaciado</th></tr>
              </thead>
              <tbody>
                {screenType.map((row) => (
                  <tr key={row.token}>
                    <td className={styles.sample} style={row.style}>{row.sample}</td>
                    <td className={styles.mono}>{row.token}</td>
                    <td>{row.font}</td>
                    <td>{row.size}</td>
                    <td>{row.tracking}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </BrandSection>

      <BrandSection
        id="superficies"
        eyebrow="Producto"
        title="Superficies"
        lede="Dos superficies sobre el fondo crema: la tarjeta blanca con borde fino, para todo, y una sola tarjeta azul por pantalla, arriba, con el personaje."
      >
        <div className={styles.grid2}>
          <Kit label="Tarjeta blanca · radio 20 · borde de 1 px al 6 %">
            <div className={styles.screen}>
              <div className={styles.edgeCard}>
                <span className={styles.micro} style={{ color: "#5E5F6A" }}>Racha</span>
                <span className={styles.statNumber}>12 días</span>
                <span className={styles.statNote}>Tu mejor racha fue de 18.</span>
              </div>
              <div className={styles.edgeCard}>
                <span className={styles.micro} style={{ color: "#5E5F6A" }}>Agua</span>
                <span className={styles.statNumber}>5 <small>de 8 vasos</small></span>
              </div>
            </div>
            <p className={styles.small}>Tarjetas, selectores y campos blancos llevan el mismo borde. Sin sombra difusa.</p>
          </Kit>
          <Kit label="Tarjeta azul · una por pantalla · radio 28">
            <div className={styles.screen}>
              <section className={styles.heroCard} aria-label="Ejemplo de tarjeta azul">
                <div className={styles.heroBody}>
                  <div>
                    <span className={styles.micro}>Ahora</span>
                    <b>Losartán 50 mg</b>
                    <p>Con el desayuno</p>
                  </div>
                  <span className={styles.heroDisc}>
                    <BrandImage src={`${CAST}/pastilla.svg`} width={96} height={96} alt="" />
                  </span>
                </div>
                <div className={styles.heroFoot}>
                  <span>08:00 · Hoy</span>
                  <span>1 de 5</span>
                </div>
              </section>
            </div>
            <p className={styles.small}>Brillo suave arriba a la izquierda y resplandor azul debajo. Aquí, y solo aquí, va el personaje.</p>
          </Kit>
        </div>
        <Kit label="Reglas de superficie">
          <Bullets
            items={[
              "Las listas siempre van dentro de una tarjeta blanca; nunca sueltas sobre el crema.",
              "Una sola tarjeta azul por pantalla, la primera.",
              "Hojas inferiores blancas con radio 32 arriba.",
              "Modales y navegación flotante son lo único con sombra marcada.",
            ]}
          />
        </Kit>
      </BrandSection>

      <BrandSection
        id="componentes"
        eyebrow="Producto"
        title="Componentes"
        lede="Réplicas de la app: botones en píldora, chips por tono, filas dentro de una tarjeta, selector, interruptor y la navegación flotante. Íconos solo cuando ayudan a entender."
      >
        <div className={styles.grid2}>
          <Kit label="Botones · Geist Bold · alturas 56, 46 y 38">
            <ul className={styles.btnRow} aria-label="Variantes de botón">
              {appButtons.map((button) => (
                <li key={button.label} className={styles.appButton} style={{ height: 46, padding: "0 18px", fontSize: 14.5, background: button.background, color: button.color, boxShadow: button.shadow }}>
                  {button.label}
                </li>
              ))}
            </ul>
            <ul className={styles.btnRow} aria-label="Tamaños de botón">
              {buttonSizes.map((size) => (
                <li key={size.label} className={styles.appButton} style={{ height: size.height, padding: `0 ${size.padding}px`, fontSize: size.size, background: "#2358E8", color: "#FFFFFF", boxShadow: size.shadow ? "0 12px 20px -6px rgba(35, 88, 232, 0.45)" : undefined }}>
                  {size.label}
                </li>
              ))}
            </ul>
          </Kit>
          <Kit label="Chips · suave y sólido">
            <ul className={styles.btnRow} aria-label="Chips suaves">
              {tones.slice(0, 5).map((tone) => (
                <li key={tone.id} className={styles.appChip} style={{ background: tone.soft, color: tone.ink }}>
                  <i style={{ background: tone.solid }} aria-hidden="true" />
                  {tone.name}
                </li>
              ))}
            </ul>
            <ul className={styles.btnRow} aria-label="Chips sólidos">
              {tones.slice(0, 5).map((tone) => (
                <li key={tone.id} className={styles.appChip} style={{ background: tone.fill, color: "#FFFFFF" }}>
                  <i style={{ background: "#FFFFFF" }} aria-hidden="true" />
                  {tone.name}
                </li>
              ))}
            </ul>
            <p className={styles.small}>El chip suave usa <code>ink</code> para el texto; el sólido usa <code>fill</code> de fondo. Plus se marca con la palabra “Plus”, en un chip violeta.</p>
          </Kit>
          <Kit label="Filas de lista · dentro de una tarjeta blanca">
            <div className={styles.screen}>
              <div className={`${styles.edgeCard} ${styles.edgeList}`}>
                {listRows.map((row) => (
                  <div key={row.title} className={styles.listRow}>
                    <Lead lead={row.lead} />
                    <div>
                      <b>{row.title}</b>
                      <span>{row.text}</span>
                    </div>
                    <span className={styles.appChip} style={{ background: row.tone.soft, color: row.tone.ink, height: 26, fontSize: 12 }}>{row.chip}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className={styles.small}>Al inicio de la fila va una hora, una fecha, una cifra o un avatar. Solo las filas de Hoy llevan personaje.</p>
          </Kit>
          <Kit label="Selector e interruptor">
            <div className={styles.screen}>
              <div className={styles.seg} aria-hidden="true">
                <span>Hoy</span>
                <span data-active="">7 días</span>
                <span>30 días</span>
                <span>Todo</span>
              </div>
              <div className={`${styles.edgeCard} ${styles.edgeList}`}>
                <div className={styles.setting}>
                  <span><b>Avisar al círculo</b>Si nadie marca la toma en 30 min</span>
                  <span className={styles.toggle} data-on="" aria-hidden="true"><i /></span>
                </div>
                <div className={styles.setting}>
                  <span><b>Modo silencio</b>De 22:00 a 07:00</span>
                  <span className={styles.toggle} aria-hidden="true"><i /></span>
                </div>
              </div>
            </div>
            <p className={styles.small}>Selector en píldora blanca con relleno de 4 y opciones de 40 de alto. Interruptor de 52 × 32 con perilla de 26.</p>
          </Kit>
          <Kit label="Navegación · píldora oscura flotante">
            <div className={styles.screen}>
              <div className={styles.navBar} aria-hidden="true">
                {navTabs.map(({ label, icon: Icon, active }) => (
                  <span key={label} className={styles.navItem} data-active={active ? "" : undefined}>
                    <Icon size={22} strokeWidth={2} />
                    {active ? label : null}
                  </span>
                ))}
              </div>
            </div>
            <p className={styles.small}>Flota a 24 del borde, 64 de alto. La pestaña activa se abre en blanco con su nombre; las demás solo muestran el ícono.</p>
          </Kit>
          <Kit label="Radios y sombras">
            <ul className={styles.radii}>
              {radii.map((item) => (
                <li key={item.label}><i style={{ borderRadius: item.radius }} aria-hidden="true" />{item.label}</li>
              ))}
            </ul>
            <ul className={styles.shadows}>
              {shadows.map((item) => (
                <li key={item.label}><i style={{ boxShadow: item.shadow }} aria-hidden="true" />{item.label}</li>
              ))}
            </ul>
          </Kit>
        </div>
      </BrandSection>

      <BrandSection
        id="ritmo"
        eyebrow="Producto"
        title="Ritmo y espaciado"
        lede="Las pantallas respiran con pocas medidas. Un título de sección queda más cerca de lo suyo que del bloque anterior."
      >
        <div className={styles.card}>
          <ul className={styles.spaceList}>
            {spacing.map((item) => (
              <li key={item.label}>
                <span className={styles.spaceValue}>{item.value}<small>px</small></span>
                <span>
                  <b>{item.label}</b>
                  <span>{item.note}</span>
                  <i className={styles.spaceBar} style={{ width: item.value * 4 }} aria-hidden="true" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </BrandSection>

      <BrandSection
        id="personajes"
        eyebrow="Producto"
        title="Personajes"
        lede="Objetos del cuidado con cara: planos, redondos y en los colores de la marca. Un personaje por pantalla, en la tarjeta azul. Las listas hablan con cifras, horas y avatares."
      >
        <BrandCard className="gap-[18px]!">
          <div className={styles.row}>
            <h3 className={styles.h3}>Elenco</h3>
            <span className={styles.small}>Cada uno tiene un tema fijo</span>
          </div>
          <ul className={styles.cast}>
            {characters.map((character) => (
              <li key={character.id}>
                <span className={styles.castStage}>
                  <BrandImage src={`${CAST}/${character.id}.svg`} width={96} height={96} alt="" />
                </span>
                <span>
                  <b>{character.name}</b>
                  <span>{character.use}</span>
                </span>
              </li>
            ))}
          </ul>
        </BrandCard>
        <Kit label="Caras de ánimo · la única excepción: un selector puede mostrar las tres">
          <ul className={styles.moods}>
            {moods.map((mood) => (
              <li key={mood.id} style={{ background: mood.soft }}>
                <BrandImage src={`${CAST}/${mood.id}.svg`} width={96} height={96} alt="" />
                <b style={{ color: mood.tone }}>{mood.name}</b>
                <span>{mood.text}</span>
              </li>
            ))}
          </ul>
        </Kit>
        <div className={styles.grid2}>
          <Kit label="Sí">
            <Bullets
              tone="green"
              items={[
                "Un personaje por pantalla, en la tarjeta azul de arriba.",
                "En Hoy, cada fila conserva su personaje.",
                "Listas y tiles con horas, fechas, cifras, avatares o una línea de tendencia.",
                "Plus marcado con la palabra “Plus”.",
                "Dos planes: Gratis y Plus ($7.99 al mes o $79.99 al año, con 7 días de prueba).",
              ]}
            />
          </Kit>
          <Kit label="No">
            <Bullets
              tone="coral"
              items={[
                "Personajes repetidos en filas, tiles o tarjetas fuera de Hoy.",
                "Íconos de adorno: cada ícono debe ayudar a entender.",
                "Estrellas, coronas o candados para marcar Plus.",
                "Notas en Caveat y estampas perforadas fuera del onboarding.",
              ]}
            />
          </Kit>
        </div>
      </BrandSection>

      <BrandSection
        id="contraste"
        eyebrow="Producto"
        title="Contraste"
        lede="WCAG 2.2 AA: 4.5:1 para texto normal y 3:1 para íconos y títulos grandes (24 px o más en pantalla)."
      >
        <div className={styles.card}>
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr><th scope="col">Muestra</th><th scope="col">Texto sobre fondo</th><th scope="col">Contraste</th><th scope="col">Uso</th></tr>
              </thead>
              <tbody>
                {contrastPairs.map((pair) => (
                  <tr key={pair.name}>
                    <td>
                      <span
                        className={styles.contrastSample}
                        style={{ color: pair.text, background: pair.background }}
                        data-outline={pair.background === "#FFFFFF" || pair.background === "#F3F1EC" ? "" : undefined}
                        aria-hidden="true"
                      >
                        Daury
                      </span>
                    </td>
                    <td>{pair.name}</td>
                    <td className={styles.mono}>{pair.ratio.toFixed(2)} : 1</td>
                    <td><span className={styles.verdict} data-tone={verdictTone[pair.verdict]}>{verdictLabel[pair.verdict]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </BrandSection>

      <AiKit
        label="Producto"
        title="Contexto para tu asistente de código"
        text="Pega el contexto en Claude Code, Cursor o Copilot (o en el archivo de instrucciones del proyecto) antes de pedir una pantalla o un componente. Los tokens van listos para CSS y para la app."
      >
        <PromptBlock title="Reglas de diseño" prompt={devContextPrompt} copyLabel="Copiar contexto" name="contexto de diseño" />
        <div className={styles.grid2}>
          <PromptBlock title="Tokens CSS" prompt={cssTokensPrompt} copyLabel="Copiar tokens CSS" name="tokens CSS" />
          <PromptBlock title="Tonos para la app (TypeScript)" prompt={appTonesPrompt} copyLabel="Copiar tonos" name="tonos para la app" />
        </div>
        <BrandCard>
          <h4 className={styles.h3Small}>Revisa el código generado</h4>
          <Checklist
            items={[
              "Usa tokens; ningún color escrito a mano.",
              <>Texto de tono con <code>ink</code>, nunca con <code>color</code>.</>,
              "Títulos de pantalla en Bricolage ExtraBold; secciones en Geist SemiBold 17.",
              "Tarjetas y selectores blancos: radio 20 y borde fino, sin sombra difusa.",
              "Margen de 24; 32 antes de cada sección, 12 después y 12 entre tarjetas.",
              "Listas dentro de una tarjeta blanca, nunca sobre el crema.",
              "Un personaje por pantalla, en la tarjeta azul.",
              "Plus marcado con la palabra, sin íconos.",
              "Contraste de 4.5:1 en todo el texto.",
              "Funciona con movimiento reducido.",
            ]}
          />
        </BrandCard>
      </AiKit>
    </>
  );
}
