export type SectionType =
  | "summary" | "experience" | "education" | "skills" | "languages"
  | "certificates" | "interests" | "projects" | "courses" | "awards"
  | "organizations" | "publications" | "references" | "declaration" | "custom";

export type TemplateId = "classic" | "sidebar" | "header-photo";
export type Align = "left" | "justify" | "right";
export type FieldValue = string | number | boolean;

export interface Item {
  id: string;
  /** Itens ocultos não aparecem na pré-visualização nem no PDF. */
  visible: boolean;
  values: Record<string, FieldValue>;
}

export interface Section {
  id: string;
  type: SectionType;
  title: string;
  items: Item[];
  align: Align;
}

export type DetailKind = "linkedin" | "website" | "nationality" | "birthdate" | "availability" | "cnh" | "visa";
export interface PersonalDetail { id: string; kind: DetailKind; value: string }
export type ContactKey = "email" | "phone" | "location";

export interface Personal {
  name: string;
  title: string;
  /** Imagem reduzida em data URL (JPEG). */
  photo: string;
  email: string;
  phone: string;
  location: string;
  contactOrder: ContactKey[];
  details: PersonalDetail[];
}

export interface Settings {
  accent: string;
  pageSize: "A4" | "Letter";
  dateFormat: "numeric" | "short" | "year";
}

export interface ResumeDoc {
  id: string;
  schemaVersion: 2;
  name: string;
  templateId: TemplateId;
  settings: Settings;
  personal: Personal;
  sections: Section[];
  createdAt: string;
  updatedAt: string;
}

export interface ResumeSummary {
  id: string;
  name: string;
  templateId: TemplateId;
  updatedAt: string;
}

export interface AppUser {
  uid: string;
  name: string | null;
  email: string | null;
  photoURL: string | null;
}
