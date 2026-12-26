import { describe, expect, it } from "vitest";
import { convertLegacy, linesToBullets, type LegacyResume } from "./legacy";
import { parseLooseDate, formatDate } from "@/lib/dates";

const old: LegacyResume = {
  id: "abc", nome: "Meu currículo", template: "perfil", criadoEm: "2026-01-01T00:00:00Z", atualizadoEm: "2026-02-01T00:00:00Z",
  data: {
    contato: { nome: "Ana Souza", cargo: "Analista", email: "a@b.com", telefone: "9", cidade: "Manaus", linkedin: "linkedin.com/in/ana", portfolio: "", foto: "data:image/jpeg;base64,AAA", cnhPossui: true, cnh: "B" },
    resumo: "Resumo aqui",
    experiencias: [{ cargo: "Estagiário", empresa: "Acme", local: "Manaus", inicio: "Jan 2024", fim: "", atual: true, descricao: "Fiz A\nFiz B\n" }, { cargo: "", empresa: "" }],
    formacoes: [{ curso: "ADS", instituicao: "UNIESBAM", inicio: "2024", fim: "2026" }],
    cursos: [{ nome: "Python", instituicao: "Bradesco", ano: "2025", cargaHoraria: "40h" }],
    habilidades: "Python, SQL ,  Git",
    idiomas: [{ idioma: "Inglês", nivel: "Avançado" }],
    voluntariado: [{ cargo: "Monitor", organizacao: "ONG", inicio: "2022", fim: "2023", descricao: "x" }],
    sectionOrder: ["habilidades", "resumo", "experiencia", "formacao", "projetos", "cursos", "voluntariado", "idiomas"],
    accentColor: "#8E2C42", textAlign: { resumo: "justify", experiencia: "right" },
  },
};

describe("convertLegacy", () => {
  const doc = convertLegacy(old);
  it("mapeia nome, modelo e cor", () => {
    expect(doc.name).toBe("Meu currículo");
    expect(doc.templateId).toBe("header-photo");
    expect(doc.settings.accent).toBe("#8E2C42");
    expect(doc.schemaVersion).toBe(2);
    expect(doc.createdAt).toBe("2026-01-01T00:00:00Z");
  });
  it("leva dados pessoais e detalhes (LinkedIn, CNH)", () => {
    expect(doc.personal.name).toBe("Ana Souza");
    expect(doc.personal.photo).toContain("data:image/jpeg");
    expect(doc.personal.details.map((d) => d.kind)).toEqual(["linkedin", "cnh"]);
    expect(doc.personal.details[1].value).toBe("B");
  });
  it("respeita a ordem antiga das seções e o alinhamento", () => {
    expect(doc.sections.map((s) => s.type).slice(0, 3)).toEqual(["skills", "summary", "experience"]);
    expect(doc.sections.find((s) => s.type === "summary")?.align).toBe("justify");
    expect(doc.sections.find((s) => s.type === "experience")?.align).toBe("right");
  });
  it("converte listas, descarta itens vazios e quebra habilidades", () => {
    const exp = doc.sections.find((s) => s.type === "experience")!;
    expect(exp.items).toHaveLength(1);
    expect(exp.items[0].values.description).toBe("• Fiz A\n• Fiz B");
    expect(exp.items[0].values.current).toBe(true);
    expect(exp.items[0].values.start).toBe("2024-01");
    expect(doc.sections.find((s) => s.type === "skills")!.items.map((i) => i.values.title)).toEqual(["Python", "SQL", "Git"]);
    expect(doc.sections.find((s) => s.type === "languages")!.items[0].values.level).toBe(4);
    expect(doc.sections.find((s) => s.type === "courses")!.items[0].values.workload).toBe("40h");
    expect(doc.sections.find((s) => s.type === "organizations")!.title).toBe("Experiência voluntária");
  });
  it("aceita currículo antigo sem dados", () => {
    const empty = convertLegacy({ id: "x", nome: "Vazio", data: null });
    expect(empty.sections.map((s) => s.type)).toEqual(["summary", "experience", "education", "courses"]);
    expect(empty.templateId).toBe("classic");
  });
});

describe("datas e tópicos", () => {
  it("entende datas soltas", () => {
    expect(parseLooseDate("Jan 2022")).toBe("2022-01");
    expect(parseLooseDate("dez/2023")).toBe("2023-12");
    expect(parseLooseDate("03/2021")).toBe("2021-03");
    expect(parseLooseDate("2020")).toBe("2020");
    expect(parseLooseDate("sei lá")).toBe("sei lá");
  });
  it("formata datas", () => {
    expect(formatDate("2022-01", "short")).toBe("Jan 2022");
    expect(formatDate("2022-01", "numeric")).toBe("01/2022");
    expect(formatDate("2022-01", "year")).toBe("2022");
  });
  it("só vira tópico com mais de uma linha", () => {
    expect(linesToBullets("uma só")).toBe("uma só");
    expect(linesToBullets("a\n\nb")).toBe("• a\n• b");
  });
});
