import type { ResumeDoc, Section } from "@/domain/types";

export interface TemplateProps {
  doc: ResumeDoc;
  sections: Section[];
  size: "A4" | "LETTER";
}
