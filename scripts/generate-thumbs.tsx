/* Gera os PDFs de exemplo de cada modelo e, se o `pdftoppm` (poppler) estiver instalado,
   também as miniaturas PNG. Uso: npm run thumbs */
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { ResumeDocument } from "../src/pdf/ResumeDocument";
import { TEMPLATE_META } from "../src/pdf/templateMeta";
import { sampleResume } from "../src/domain/sampleData";

mkdirSync("scripts/out", { recursive: true });
for (const meta of TEMPLATE_META) {
  const doc = sampleResume(meta.id, { photo: meta.supportsPhoto });
  const buf = await renderToBuffer(createElement(ResumeDocument, { doc }) as never);
  const pdfPath = `scripts/out/${meta.id}.pdf`;
  writeFileSync(pdfPath, buf);
  try {
    execFileSync("pdftoppm", ["-png", "-r", "70", "-f", "1", "-l", "1", "-singlefile", pdfPath, `scripts/out/${meta.id}`]);
    console.log("ok", meta.id);
  } catch {
    console.log("PDF gerado (sem pdftoppm, miniatura não criada):", pdfPath);
  }
}
