import { uid } from "@/lib/id";
import { t } from "@/i18n";
import { SECTION_SCHEMAS } from "./sectionSchemas";
import type {
  Item, Personal, ResumeDoc, Section, SectionType, Settings, TemplateId, FieldValue,
} from "./types";

export const DEFAULT_ACCENT = "#0B7554";

export const defaultSettings = (): Settings => ({ accent: DEFAULT_ACCENT, pageSize: "A4", dateFormat: "short" });

export const emptyPersonal = (): Personal => ({
  name: "", title: "", photo: "", email: "", phone: "", location: "",
  contactOrder: ["email", "phone", "location"], details: [],
});

export function newItem(type: SectionType, values: Record<string, FieldValue> = {}): Item {
  const base: Record<string, FieldValue> = {};
  for (const field of SECTION_SCHEMAS[type].fields) {
    base[field.key] = field.kind === "checkbox" ? false : field.kind === "rating" ? 0 : "";
  }
  return { id: uid(), visible: true, values: { ...base, ...values } };
}

export function newSection(type: SectionType, title?: string): Section {
  const schema = SECTION_SCHEMAS[type];
  return {
    id: uid(), type, title: title ?? t.sections[type].title,
    items: schema.singleItem ? [newItem(type)] : [], align: "left",
  };
}

const INITIAL_SECTIONS: SectionType[] = ["summary", "experience", "education", "courses"];

export function newResume(templateId: TemplateId, name: string): ResumeDoc {
  const now = new Date().toISOString();
  return {
    id: "", schemaVersion: 2, name, templateId, settings: defaultSettings(), personal: emptyPersonal(),
    sections: INITIAL_SECTIONS.map((type) => newSection(type)), createdAt: now, updatedAt: now,
  };
}

const hasText = (v: FieldValue | undefined) => typeof v === "string" && v.trim().length > 0;

/** O currículo tem algum conteúdo escrito pela pessoa? */
export function hasContent(doc: ResumeDoc): boolean {
  const p = doc.personal;
  if ([p.name, p.title, p.email, p.phone, p.location, p.photo].some((v) => v.trim())) return true;
  if (p.details.some((d) => d.value.trim())) return true;
  return doc.sections.some((s) => s.items.some((i) => Object.values(i.values).some(hasText)));
}

/** Versão "de exemplo" mostrada na pré-visualização enquanto o currículo está vazio. */
export function withPlaceholder(doc: ResumeDoc): ResumeDoc {
  const fill = (type: SectionType): Item => {
    const values: Record<string, FieldValue> = {};
    for (const field of SECTION_SCHEMAS[type].fields) {
      const label = (t.sections[type].fields as Record<string, string>)[field.key] ?? field.key;
      if (field.kind === "textarea" || field.kind === "text") values[field.key] = `Preencha ${label.toLowerCase()} aqui`;
      if (field.kind === "date") values[field.key] = "2024-01";
    }
    if (type === "summary") values.text = t.placeholder.summary;
    return { id: `ph-${type}`, visible: true, values };
  };
  return {
    ...doc,
    personal: {
      ...doc.personal, name: t.placeholder.name, title: t.placeholder.title,
      email: "seuemail@exemplo.com", phone: "(00) 00000-0000", location: "Sua cidade, UF",
    },
    sections: doc.sections.map((s) =>
      ["summary", "experience", "education", "courses"].includes(s.type) ? { ...s, items: [fill(s.type)] } : s,
    ),
  };
}
