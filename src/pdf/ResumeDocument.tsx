import { Document } from "@react-pdf/renderer";
import type { ResumeDoc, TemplateId } from "@/domain/types";
import { visibleSections } from "./helpers";
import { ClassicTemplate } from "./templates/classic";
import { HeaderPhotoTemplate } from "./templates/headerPhoto";
import { SidebarTemplate } from "./templates/sidebar";
import type { TemplateProps } from "./templates/types";

const COMPONENTS: Record<TemplateId, (p: TemplateProps) => React.ReactElement> = {
  classic: ClassicTemplate,
  sidebar: SidebarTemplate,
  "header-photo": HeaderPhotoTemplate,
};

/** O mesmo documento serve para a pré-visualização e para o PDF baixado. */
export function ResumeDocument({ doc }: { doc: ResumeDoc }) {
  const Template = COMPONENTS[doc.templateId] ?? ClassicTemplate;
  return (
    <Document title={doc.name} author={doc.personal.name || undefined} creator="Currículo Direto" producer="Currículo Direto">
      <Template doc={doc} sections={visibleSections(doc)} size={doc.settings.pageSize === "Letter" ? "LETTER" : "A4"} />
    </Document>
  );
}
