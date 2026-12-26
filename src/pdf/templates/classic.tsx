import { Page, Text, View } from "@react-pdf/renderer";
import { contactItems } from "../helpers";
import { InlineContacts, SectionBody, SectionTitle, type Theme } from "../parts";
import type { TemplateProps } from "./types";

export function ClassicTemplate({ doc, sections, size }: TemplateProps) {
  const accent = doc.settings.accent;
  const theme: Theme = {
    accent, text: "#1a1a1a", muted: "#555b61", font: "Times-Roman", size: 10.5,
    heading: { fontFamily: "Times-Roman", fontWeight: "bold", fontSize: 10.5, letterSpacing: 0.2, color: accent, borderBottomWidth: 1, borderBottomColor: accent, borderBottomStyle: "solid", paddingBottom: 2, marginTop: 13, marginBottom: 6 },
    dotOn: accent, dotOff: "#d4d8d3",
  };
  const p = doc.personal;
  return (
    <Page size={size} style={{ fontFamily: theme.font, padding: 40, paddingTop: 36 }}>
      <View style={{ alignItems: "center", marginBottom: 4 }}>
        <Text style={{ fontSize: 24, fontWeight: "bold", color: accent }}>{p.name}</Text>
        {p.title ? <Text style={{ fontSize: 12, color: theme.muted, marginTop: 2 }}>{p.title}</Text> : null}
        <View style={{ marginTop: 5 }}>
          <InlineContacts items={contactItems(doc)} color={theme.muted} size={9.5} align="center" />
        </View>
      </View>
      {sections.map((s) => (
        <View key={s.id}>
          <SectionTitle title={s.title.toUpperCase()} theme={theme} />
          <SectionBody section={s} doc={doc} theme={theme} />
        </View>
      ))}
    </Page>
  );
}
