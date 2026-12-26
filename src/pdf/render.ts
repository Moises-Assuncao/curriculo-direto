import { createElement } from "react";
import { pdf } from "@react-pdf/renderer";
import type { ResumeDoc } from "@/domain/types";
import { ResumeDocument } from "./ResumeDocument";

/** Gera o PDF no navegador. Carregado sob demanda (é um módulo pesado). */
export async function renderPdfBlob(doc: ResumeDoc): Promise<Blob> {
  return pdf(createElement(ResumeDocument, { doc }) as unknown as Parameters<typeof pdf>[0]).toBlob();
}
