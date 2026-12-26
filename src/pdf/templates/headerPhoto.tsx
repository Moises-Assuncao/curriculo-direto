import { Image, Page, Text, View } from "@react-pdf/renderer";
import { contactItems, shade, tint } from "../helpers";
import { InlineContacts, SectionBody, SectionTitle, type Theme } from "../parts";
import type { TemplateProps } from "./types";

export function HeaderPhotoTemplate({ doc, sections, size }: TemplateProps) {
  const accent = doc.settings.accent;
  const band = tint(accent, 0.9);
  const theme: Theme = {
    accent, text: "#1d2329", muted: "#5b6560", font: "Helvetica", size: 9.5,
    heading: { fontFamily: "Helvetica", fontWeight: "bold", fontSize: 9, letterSpacing: 0.2, color: shade(accent, 0.2), backgroundColor: band, paddingVertical: 4, paddingHorizontal: 8, marginTop: 12, marginBottom: 7 },
    dotOn: accent, dotOff: "#d4d8d3",
  };
  const p = doc.personal;
  return (
    <Page size={size} style={{ fontFamily: theme.font, paddingTop: 30, paddingBottom: 34 }}>
      <View style={{ backgroundColor: band, paddingHorizontal: 40, paddingTop: 30, paddingBottom: 20, marginTop: -30, flexDirection: "row", alignItems: "center" }}>
        {p.photo ? <Image src={p.photo} style={{ width: 70, height: 70, borderRadius: 35, objectFit: "cover", marginRight: 18 }} /> : null}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 22, fontWeight: "bold", color: shade(accent, 0.25) }}>{p.name}</Text>
          {p.title ? <Text style={{ fontSize: 11.5, color: theme.muted, marginTop: 2 }}>{p.title}</Text> : null}
          <View style={{ marginTop: 6 }}>
            <InlineContacts items={contactItems(doc)} color={theme.muted} size={8.8} />
          </View>
        </View>
      </View>
      <View style={{ paddingHorizontal: 40 }}>
        {sections.map((s) => (
          <View key={s.id}>
            <SectionTitle title={s.title.toUpperCase()} theme={theme} />
            <SectionBody section={s} doc={doc} theme={theme} datesLeft />
          </View>
        ))}
      </View>
    </Page>
  );
}
