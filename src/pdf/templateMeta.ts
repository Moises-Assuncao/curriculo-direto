import type { TemplateId } from "@/domain/types";

export type TemplateCategory = "simple" | "modern" | "creative";

export interface TemplateMeta {
  id: TemplateId;
  category: TemplateCategory;
  /** Modelos com foto ou colunas são mais bonitos, mas alguns ATS leem pior. */
  atsSafe: boolean;
  supportsPhoto: boolean;
}

/** Só metadados (sem react-pdf), para a interface carregar leve. */
export const TEMPLATE_META: TemplateMeta[] = [
  { id: "classic", category: "simple", atsSafe: true, supportsPhoto: false },
  { id: "header-photo", category: "modern", atsSafe: false, supportsPhoto: true },
  { id: "sidebar", category: "creative", atsSafe: false, supportsPhoto: true },
];

export const getTemplateMeta = (id: TemplateId): TemplateMeta => TEMPLATE_META.find((m) => m.id === id) ?? TEMPLATE_META[0];
export const thumbUrl = (id: TemplateId) => `/thumbs/${id}.webp`;
