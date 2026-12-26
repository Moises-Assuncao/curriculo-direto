// @vitest-environment node
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { sampleResume } from "@/domain/sampleData";
import { newResume } from "@/domain/defaults";
import type { TemplateId } from "@/domain/types";
import { TEMPLATE_META } from "./templateMeta";
import { ResumeDocument } from "./ResumeDocument";
import { visibleSections } from "./helpers";

const render = async (doc: Parameters<typeof visibleSections>[0]) => renderToBuffer(createElement(ResumeDocument, { doc }) as never);
const pages = (buf: Buffer) => (buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;

describe("modelos de PDF", () => {
  for (const meta of TEMPLATE_META) {
    it(`${meta.id}: gera um PDF válido de 1 página com dados de exemplo`, async () => {
      const buf = await render(sampleResume(meta.id));
      expect(buf.subarray(0, 4).toString()).toBe("%PDF");
      expect(buf.length).toBeGreaterThan(2000);
      expect(pages(buf)).toBe(1);
    });

    it(`${meta.id}: currículo longo quebra em mais de uma página`, async () => {
      const doc = sampleResume(meta.id, { long: true });
      const exp = doc.sections.find((s) => s.type === "experience")!;
      for (let i = 0; i < 6; i++) exp.items.push({ ...exp.items[0], id: `x${i}` });
      expect(pages(await render(doc))).toBeGreaterThan(1);
    });

    it(`${meta.id}: currículo vazio não quebra`, async () => {
      const buf = await render(newResume(meta.id as TemplateId, "Vazio"));
      expect(buf.subarray(0, 4).toString()).toBe("%PDF");
    });
  }

  it("itens ocultos e seções sem itens não entram no PDF", () => {
    const doc = sampleResume("classic");
    doc.sections.find((s) => s.type === "skills")!.items.forEach((i) => (i.visible = false));
    expect(visibleSections(doc).some((s) => s.type === "skills")).toBe(false);
  });
});
