import { newItem, newSection, newResume } from "./defaults";
import { SAMPLE_AVATAR } from "./sampleAvatar";
import type { ResumeDoc, SectionType, TemplateId, FieldValue } from "./types";

const sec = (type: SectionType, rows: Record<string, FieldValue>[], title?: string) => {
  const s = newSection(type, title);
  s.items = rows.map((r) => newItem(type, r));
  return s;
};

/** Currículo fictício, usado nas miniaturas, no exemplo da página inicial e nos testes. */
export function sampleResume(templateId: TemplateId, opts: { photo?: boolean; long?: boolean } = {}): ResumeDoc {
  const doc = newResume(templateId, "Exemplo");
  doc.personal = {
    ...doc.personal, name: "Marina Costa", title: "Analista de Sistemas",
    email: "marina.costa@email.com", phone: "(92) 99999-0000", location: "Manaus, AM",
    photo: opts.photo === false ? "" : SAMPLE_AVATAR,
    details: [
      { id: "d1", kind: "linkedin", value: "linkedin.com/in/marinacosta" },
      { id: "d2", kind: "cnh", value: "B" },
    ],
  };
  const exp = [
    { title: "Analista de Sistemas Júnior", subtitle: "Tech Norte", location: "Manaus, AM", start: "2024-03", end: "", current: true,
      description: "• Desenvolvimento e manutenção de rotinas internas em Python e SQL\n• Automação de relatórios que reduziu o retrabalho em 30%\n• Suporte a usuários e documentação dos processos" },
    { title: "Estagiária de TI", subtitle: "Loja Amazonas", location: "Manaus, AM", start: "2023-02", end: "2024-02", current: false,
      description: "• Organização de planilhas e controle de estoque\n• Apoio ao atendimento e suporte técnico" },
  ];
  if (opts.long) for (let i = 0; i < 5; i++) exp.push({ ...exp[1], title: `Cargo adicional ${i + 1}`, subtitle: "Empresa de exemplo" });
  doc.sections = [
    sec("summary", [{ text: "Analista de sistemas com foco em automação de processos e análise de dados. Organizada, proativa e sempre buscando aprender novas ferramentas para melhorar o dia a dia das equipes." }]),
    sec("experience", exp),
    sec("education", [{ title: "Tecnólogo em Análise e Desenvolvimento de Sistemas", subtitle: "Centro Universitário UNIESBAM", location: "Manaus, AM", start: "2024-01", end: "2026-07", description: "" }]),
    sec("skills", [{ title: "Python" }, { title: "SQL" }, { title: "Git e GitHub" }, { title: "Power BI" }, { title: "Excel" }]),
    sec("languages", [{ title: "Português", level: 5 }, { title: "Inglês", level: 3 }]),
    sec("courses", [
      { title: "Python — Básico", subtitle: "Fundação Bradesco", date: "2025", workload: "40h" },
      { title: "Bases SQL com Python", subtitle: "Samsung Ocean", date: "2025", workload: "30h" },
      { title: "Power BI", subtitle: "Microlins", date: "2024", workload: "20h" },
    ]),
    sec("awards", [{ title: "Destaque acadêmico", subtitle: "UNIESBAM", date: "2025", description: "" }]),
  ];
  return doc;
}
