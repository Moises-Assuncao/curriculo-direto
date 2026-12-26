import type { SectionType } from "./types";

export type FieldKind = "text" | "textarea" | "date" | "url" | "email" | "tel" | "rating" | "checkbox" | "image";
/** Papel do campo na hora de montar o currículo (pré-visualização e PDF). */
export type FieldRole =
  | "title" | "subtitle" | "location" | "start" | "end" | "current"
  | "date" | "description" | "link" | "level" | "extra" | "signature";

export interface FieldDef {
  key: string;
  kind: FieldKind;
  role: FieldRole;
  required?: boolean;
}

export type SectionLayout = "entry" | "tags" | "levels" | "text";

export interface SectionSchema {
  type: SectionType;
  layout: SectionLayout;
  /** Só um item por seção (ex.: Resumo, Declaração). */
  singleItem?: boolean;
  /** Pode ser adicionada mais de uma vez. */
  repeatable?: boolean;
  fields: FieldDef[];
}

const f = (key: string, kind: FieldKind, role: FieldRole, required = false): FieldDef => ({ key, kind, role, required });

export const SECTION_SCHEMAS: Record<SectionType, SectionSchema> = {
  summary: { type: "summary", layout: "text", singleItem: true, fields: [f("text", "textarea", "description")] },
  experience: {
    type: "experience", layout: "entry",
    fields: [f("title", "text", "title", true), f("subtitle", "text", "subtitle"), f("location", "text", "location"),
      f("start", "date", "start"), f("end", "date", "end"), f("current", "checkbox", "current"), f("description", "textarea", "description")],
  },
  education: {
    type: "education", layout: "entry",
    fields: [f("title", "text", "title", true), f("subtitle", "text", "subtitle"), f("location", "text", "location"),
      f("start", "date", "start"), f("end", "date", "end"), f("description", "textarea", "description")],
  },
  skills: { type: "skills", layout: "tags", fields: [f("title", "text", "title", true), f("level", "rating", "level")] },
  languages: { type: "languages", layout: "levels", fields: [f("title", "text", "title", true), f("level", "rating", "level")] },
  certificates: {
    type: "certificates", layout: "entry",
    fields: [f("title", "text", "title", true), f("subtitle", "text", "subtitle"), f("date", "date", "date"), f("link", "url", "link")],
  },
  interests: { type: "interests", layout: "tags", fields: [f("title", "text", "title", true), f("description", "text", "description")] },
  projects: {
    type: "projects", layout: "entry",
    fields: [f("title", "text", "title", true), f("subtitle", "text", "subtitle"), f("start", "date", "start"),
      f("end", "date", "end"), f("description", "textarea", "description"), f("link", "url", "link")],
  },
  courses: {
    type: "courses", layout: "entry",
    fields: [f("title", "text", "title", true), f("subtitle", "text", "subtitle"), f("date", "date", "date"),
      f("workload", "text", "extra"), f("description", "textarea", "description")],
  },
  awards: {
    type: "awards", layout: "entry",
    fields: [f("title", "text", "title", true), f("subtitle", "text", "subtitle"), f("date", "date", "date"), f("description", "textarea", "description")],
  },
  organizations: {
    type: "organizations", layout: "entry",
    fields: [f("title", "text", "title", true), f("subtitle", "text", "subtitle"), f("start", "date", "start"),
      f("end", "date", "end"), f("description", "textarea", "description")],
  },
  publications: {
    type: "publications", layout: "entry",
    fields: [f("title", "text", "title", true), f("subtitle", "text", "subtitle"), f("date", "date", "date"), f("link", "url", "link")],
  },
  references: {
    type: "references", layout: "entry",
    fields: [f("title", "text", "title", true), f("subtitle", "text", "subtitle"), f("company", "text", "extra"),
      f("email", "email", "extra"), f("phone", "tel", "extra")],
  },
  declaration: {
    type: "declaration", layout: "text", singleItem: true,
    fields: [f("text", "textarea", "description"), f("location", "text", "location"), f("date", "date", "date"), f("signature", "image", "signature")],
  },
  custom: {
    type: "custom", layout: "entry", repeatable: true,
    fields: [f("title", "text", "title", true), f("subtitle", "text", "subtitle"), f("start", "date", "start"),
      f("end", "date", "end"), f("description", "textarea", "description")],
  },
};

/** Ordem em que os cartões aparecem no modal "Adicionar conteúdo". */
export const MODAL_SECTION_ORDER: SectionType[] = [
  "education", "experience", "skills", "languages", "certificates", "interests", "projects",
  "courses", "awards", "organizations", "publications", "references", "declaration", "custom",
];
