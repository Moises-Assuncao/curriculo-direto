import { Font, Image, Link, Text, View } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/types";
import { SECTION_SCHEMAS } from "@/domain/sectionSchemas";
import type { Align, ResumeDoc, Section } from "@/domain/types";
import { entryParts, levelLabel, linkHref, type ContactItem } from "./helpers";

// Sem hifenização automática: palavras em português não são cortadas no fim da linha.
Font.registerHyphenationCallback((word) => [word]);

export interface Theme {
  accent: string;
  text: string;
  muted: string;
  font: string;
  size: number;
  /** Estilo do título de cada seção. */
  heading: Style;
  /** Cor dos pontinhos dos idiomas. */
  dotOn: string;
  dotOff: string;
}

const BULLET = /^\s*[•\-*]\s+/;

export function Description({ text, align, theme, size }: { text: string; align: Align; theme: Theme; size?: number }) {
  const fs = size ?? theme.size;
  const lines = text.split("\n").filter((l) => l.trim());
  return (
    <View>
      {lines.map((line, i) =>
        BULLET.test(line) ? (
          <View key={i} style={{ flexDirection: "row", marginTop: 1.5 }} wrap={false}>
            <Text style={{ width: 10, fontSize: fs, color: theme.text }}>•</Text>
            <Text style={{ flex: 1, fontSize: fs, color: theme.text, textAlign: align, lineHeight: 1.4 }}>{line.replace(BULLET, "")}</Text>
          </View>
        ) : (
          <Text key={i} style={{ fontSize: fs, color: theme.text, textAlign: align, lineHeight: 1.4, marginTop: i ? 1.5 : 0 }}>{line}</Text>
        ),
      )}
    </View>
  );
}

export function InlineContacts({ items, color, size, separator = "  |  ", align = "left" }: {
  items: ContactItem[]; color: string; size: number; separator?: string; align?: Align | "center";
}) {
  return (
    <Text style={{ fontSize: size, color, textAlign: align, lineHeight: 1.5 }}>
      {items.map((c, i) => (
        <Text key={i}>
          {i > 0 ? separator : ""}
          {c.href ? <Link src={c.href} style={{ color, textDecoration: "none" }}>{c.text}</Link> : c.text}
        </Text>
      ))}
    </Text>
  );
}

export function Dots({ level, on, off }: { level: number; on: string; off: string }) {
  return (
    <View style={{ flexDirection: "row" }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={{ width: 5, height: 5, borderRadius: 2.5, marginRight: 2.5, backgroundColor: i <= level ? on : off }} />
      ))}
    </View>
  );
}

export function SectionTitle({ title, theme }: { title: string; theme: Theme }) {
  return <Text minPresenceAhead={48} style={theme.heading}>{title}</Text>;
}

interface BodyProps { section: Section; doc: ResumeDoc; theme: Theme; datesLeft?: boolean; showDots?: boolean }

export function SectionBody({ section, doc, theme, datesLeft = false, showDots = false }: BodyProps) {
  const schema = SECTION_SCHEMAS[section.type];
  const { settings } = doc;
  const small = theme.size - 1;

  if (schema.layout === "text") {
    const first = section.items[0];
    const text = String(first?.values.text ?? "");
    const loc = String(first?.values.location ?? "");
    const date = entryParts(section, first, settings).dates;
    const sig = String(first?.values.signature ?? "");
    return (
      <View>
        {text ? <Description text={text} align={section.align} theme={theme} /> : null}
        {loc || date ? <Text style={{ fontSize: small, color: theme.muted, marginTop: 4 }}>{[loc, date].filter(Boolean).join(", ")}</Text> : null}
        {sig ? <Image src={sig} style={{ height: 36, marginTop: 4, objectFit: "contain", alignSelf: "flex-start" }} /> : null}
      </View>
    );
  }

  if (schema.layout === "tags") {
    const labels = section.items.map((item) => {
      const p = entryParts(section, item, settings);
      const extra = p.description || (p.level ? levelLabel(p.level) : "");
      return extra ? `${p.title} (${extra})` : p.title;
    });
    return <Text style={{ fontSize: theme.size, color: theme.text, textAlign: section.align, lineHeight: 1.5 }}>{labels.join("  •  ")}</Text>;
  }

  if (schema.layout === "levels") {
    return (
      <View>
        {section.items.map((item) => {
          const p = entryParts(section, item, settings);
          return (
            <View key={item.id} wrap={false} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
              <Text style={{ fontSize: theme.size, color: theme.text }}>
                {p.title}{p.level ? <Text style={{ color: theme.muted }}>{` — ${levelLabel(p.level)}`}</Text> : null}
              </Text>
              {showDots && p.level ? <Dots level={p.level} on={theme.dotOn} off={theme.dotOff} /> : null}
            </View>
          );
        })}
      </View>
    );
  }

  // layout "entry"
  return (
    <View>
      {section.items.map((item) => {
        const p = entryParts(section, item, settings);
        const meta = [p.location, ...p.extras].filter(Boolean).join("  ·  ");
        const heading = (
          <Text style={{ fontSize: theme.size + 0.5, fontWeight: "bold", color: theme.text }}>
            {p.title}
            {p.subtitle ? <Text style={{ fontWeight: "normal" }}>{datesLeft ? "" : ` — ${p.subtitle}`}</Text> : null}
          </Text>
        );
        const link = p.link ? <Link src={linkHref(p.link)} style={{ fontSize: small, color: theme.accent, textDecoration: "none", marginTop: 1 }}>{p.link.replace(/^https?:\/\//i, "")}</Link> : null;
        const desc = p.description ? <View style={{ marginTop: 2 }}><Description text={p.description} align={section.align} theme={theme} /></View> : null;

        if (datesLeft) {
          return (
            <View key={item.id} style={{ flexDirection: "row", marginBottom: 7 }}>
              <View style={{ width: 92, paddingRight: 8 }}>
                {p.dates ? <Text style={{ fontSize: small, color: theme.muted }}>{p.dates}</Text> : null}
                {p.location ? <Text style={{ fontSize: small, color: theme.muted }}>{p.location}</Text> : null}
              </View>
              <View style={{ flex: 1 }}>
                <View wrap={false}>
                  {heading}
                  {p.subtitle ? <Text style={{ fontSize: theme.size, color: theme.text }}>{p.subtitle}</Text> : null}
                  {p.extras.length ? <Text style={{ fontSize: small, color: theme.muted }}>{p.extras.join("  ·  ")}</Text> : null}
                </View>
                {desc}
                {link}
              </View>
            </View>
          );
        }

        return (
          <View key={item.id} style={{ marginBottom: 7 }}>
            <View wrap={false}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <View style={{ flex: 1 }}>{heading}</View>
                {p.dates ? <Text style={{ fontSize: small, color: theme.muted, marginLeft: 8 }}>{p.dates}</Text> : null}
              </View>
              {meta ? <Text style={{ fontSize: small, color: theme.muted }}>{meta}</Text> : null}
            </View>
            {desc}
            {link}
          </View>
        );
      })}
    </View>
  );
}
