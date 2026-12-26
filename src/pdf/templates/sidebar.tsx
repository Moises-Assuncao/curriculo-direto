import { Image, Page, Text, View } from "@react-pdf/renderer";
import type { SectionType } from "@/domain/types";
import { contactItems, shade } from "../helpers";
import { SectionBody, SectionTitle, type Theme } from "../parts";
import type { TemplateProps } from "./types";

/** Seções que ficam na coluna escura da esquerda. */
const LEFT: SectionType[] = ["summary", "languages", "interests", "awards"];

export function SidebarTemplate({ doc, sections, size }: TemplateProps) {
  const accent = doc.settings.accent;
  const dark = shade(accent, 0.55);
  const left = sections.filter((s) => LEFT.includes(s.type));
  const right = sections.filter((s) => !LEFT.includes(s.type));
  const p = doc.personal;

  const leftTheme: Theme = {
    accent: "#ffffff", text: "#f2f6f4", muted: "#c3d3cc", font: "Helvetica", size: 9,
    heading: { fontFamily: "Helvetica", fontWeight: "bold", fontSize: 9, letterSpacing: 0.2, color: "#ffffff", borderBottomWidth: 0.8, borderBottomColor: "#ffffff66", borderBottomStyle: "solid", paddingBottom: 3, marginTop: 14, marginBottom: 6 },
    dotOn: "#ffffff", dotOff: "#ffffff44",
  };
  const rightTheme: Theme = {
    accent, text: "#1d2329", muted: "#5b6560", font: "Helvetica", size: 9.5,
    heading: { fontFamily: "Helvetica", fontWeight: "bold", fontSize: 10, letterSpacing: 0.2, color: accent, borderBottomWidth: 1.2, borderBottomColor: accent, borderBottomStyle: "solid", paddingBottom: 3, marginTop: 14, marginBottom: 7 },
    dotOn: accent, dotOff: "#d4d8d3",
  };

  return (
    <Page size={size} style={{ fontFamily: "Helvetica", paddingTop: 32, paddingBottom: 32 }}>
      {/* Faixa escura repetida em todas as páginas */}
      <View fixed style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: "36%", backgroundColor: dark }} />
      <View style={{ flexDirection: "row" }}>
        <View style={{ width: "36%", paddingHorizontal: 22 }}>
          {p.photo ? (
            <View style={{ alignItems: "center", marginBottom: 12 }}>
              <Image src={p.photo} style={{ width: 92, height: 92, borderRadius: 46, objectFit: "cover" }} />
            </View>
          ) : null}
          <Text style={{ fontSize: 18, fontWeight: "bold", color: "#ffffff", textAlign: "center" }}>{p.name}</Text>
          {p.title ? <Text style={{ fontSize: 10.5, color: leftTheme.muted, textAlign: "center", marginTop: 3 }}>{p.title}</Text> : null}
          <View style={{ marginTop: 14, borderTopWidth: 0.8, borderTopColor: "#ffffff66", borderTopStyle: "solid", paddingTop: 10 }}>
            {contactItems(doc).map((c, i) => (
              <Text key={i} style={{ fontSize: 8.8, color: "#f2f6f4", marginBottom: 3 }}>{c.text}</Text>
            ))}
          </View>
          {left.map((s) => (
            <View key={s.id}>
              <SectionTitle title={s.title.toUpperCase()} theme={leftTheme} />
              <SectionBody section={s} doc={doc} theme={leftTheme} showDots />
            </View>
          ))}
        </View>
        <View style={{ width: "64%", paddingHorizontal: 28 }}>
          {right.map((s) => (
            <View key={s.id}>
              <SectionTitle title={s.title.toUpperCase()} theme={rightTheme} />
              <SectionBody section={s} doc={doc} theme={rightTheme} />
            </View>
          ))}
        </View>
      </View>
    </Page>
  );
}
