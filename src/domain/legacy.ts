import { uid } from "@/lib/id";
import { parseLooseDate } from "@/lib/dates";
import { t } from "@/i18n";
import { newItem, newSection, defaultSettings, emptyPersonal } from "./defaults";
import type { Align, Item, PersonalDetail, ResumeDoc, Section, SectionType, TemplateId } from "./types";

/* Formato do site antigo (v1). Fica só aqui, para a migração. */
interface LegacyData {
  contato?: { nome?: string; cargo?: string; email?: string; telefone?: string; cidade?: string; linkedin?: string; portfolio?: string; foto?: string; cnhPossui?: boolean; cnh?: string };
  resumo?: string;
  experiencias?: { cargo?: string; empresa?: string; local?: string; inicio?: string; fim?: string; atual?: boolean; descricao?: string }[];
  formacoes?: { curso?: string; instituicao?: string; local?: string; inicio?: string; fim?: string }[];
  cursos?: { nome?: string; instituicao?: string; ano?: string; cargaHoraria?: string }[];
  projetos?: { nome?: string; descricao?: string; link?: string }[];
  voluntariado?: { cargo?: string; organizacao?: string; inicio?: string; fim?: string; descricao?: string }[];
  habilidades?: string;
  idiomas?: { idioma?: string; nivel?: string }[];
  sectionOrder?: string[];
  accentColor?: string;
  textAlign?: Record<string, string>;
}
export interface LegacyResume {
  id: string; nome?: string; template?: string; data?: LegacyData | null; criadoEm?: string; atualizadoEm?: string;
}

const TEMPLATE_MAP: Record<string, TemplateId> = {
  classico: "classic", moderno: "classic", compacto: "classic", perfil: "header-photo", executivo: "sidebar", criativo: "sidebar",
};
const OLD_ACCENT: Record<string, string> = { classico: "#12181F", executivo: "#12181F" };
const SECTION_MAP: Record<string, SectionType> = {
  resumo: "summary", experiencia: "experience", formacao: "education", projetos: "projects",
  cursos: "courses", voluntariado: "organizations", habilidades: "skills", idiomas: "languages",
};
const LEVEL_MAP: Record<string, number> = { "básico": 1, basico: 1, intermediário: 3, intermediario: 3, avançado: 4, avancado: 4, fluente: 5, nativo: 5 };
const OLD_DEFAULT_ORDER = ["resumo", "experiencia", "formacao", "projetos", "cursos", "voluntariado", "habilidades", "idiomas"];
const ALWAYS: SectionType[] = ["summary", "experience", "education", "courses"];

/** Várias linhas viram tópicos; uma linha só continua como texto corrido. */
export function linesToBullets(text: string | undefined): string {
  const lines = (text ?? "").split("\n").map((l) => l.trim().replace(/^[-•*]\s*/, "")).filter(Boolean);
  if (lines.length <= 1) return lines[0] ?? "";
  return lines.map((l) => `• ${l}`).join("\n");
}

const s = (v: string | undefined) => (v ?? "").trim();

export function isLegacy(raw: unknown): raw is LegacyResume {
  return typeof raw === "object" && raw !== null && (raw as { schemaVersion?: number }).schemaVersion !== 2;
}

export function convertLegacy(old: LegacyResume): ResumeDoc {
  const d: LegacyData = old.data ?? {};
  const c = d.contato ?? {};
  const now = new Date().toISOString();

  const details: PersonalDetail[] = [];
  if (s(c.linkedin)) details.push({ id: uid(), kind: "linkedin", value: s(c.linkedin) });
  if (s(c.portfolio)) details.push({ id: uid(), kind: "website", value: s(c.portfolio) });
  if (c.cnhPossui && s(c.cnh)) details.push({ id: uid(), kind: "cnh", value: s(c.cnh) });

  const items: Record<SectionType, Item[]> = {} as Record<SectionType, Item[]>;
  items.summary = [newItem("summary", { text: s(d.resumo) })];
  items.experience = (d.experiencias ?? []).filter((e) => s(e.cargo) || s(e.empresa)).map((e) =>
    newItem("experience", {
      title: s(e.cargo), subtitle: s(e.empresa), location: s(e.local), start: parseLooseDate(s(e.inicio)),
      end: e.atual ? "" : parseLooseDate(s(e.fim)), current: Boolean(e.atual), description: linesToBullets(e.descricao),
    }));
  items.education = (d.formacoes ?? []).filter((e) => s(e.curso) || s(e.instituicao)).map((e) =>
    newItem("education", {
      title: s(e.curso), subtitle: s(e.instituicao), location: s(e.local),
      start: parseLooseDate(s(e.inicio)), end: parseLooseDate(s(e.fim)),
    }));
  items.courses = (d.cursos ?? []).filter((e) => s(e.nome)).map((e) =>
    newItem("courses", { title: s(e.nome), subtitle: s(e.instituicao), date: parseLooseDate(s(e.ano)), workload: s(e.cargaHoraria) }));
  items.projects = (d.projetos ?? []).filter((e) => s(e.nome)).map((e) =>
    newItem("projects", { title: s(e.nome), description: s(e.descricao), link: s(e.link) }));
  items.organizations = (d.voluntariado ?? []).filter((e) => s(e.cargo) || s(e.organizacao)).map((e) =>
    newItem("organizations", {
      title: s(e.organizacao), subtitle: s(e.cargo), start: parseLooseDate(s(e.inicio)),
      end: parseLooseDate(s(e.fim)), description: linesToBullets(e.descricao),
    }));
  items.skills = s(d.habilidades).split(",").map((x) => x.trim()).filter(Boolean).map((title) => newItem("skills", { title }));
  items.languages = (d.idiomas ?? []).filter((e) => s(e.idioma)).map((e) =>
    newItem("languages", { title: s(e.idioma), level: LEVEL_MAP[s(e.nivel).toLowerCase()] ?? 3 }));

  const order = (d.sectionOrder?.length ? d.sectionOrder : OLD_DEFAULT_ORDER).filter((k) => SECTION_MAP[k]);
  for (const k of OLD_DEFAULT_ORDER) if (!order.includes(k)) order.push(k);

  const sections: Section[] = [];
  for (const key of order) {
    const type = SECTION_MAP[key];
    const list = items[type] ?? [];
    if (!list.length && !ALWAYS.includes(type)) continue;
    const base = newSection(type, key === "voluntariado" ? "Experiência voluntária" : t.sections[type].title);
    const align = (d.textAlign?.[key] ?? "left") as Align;
    sections.push({
      ...base, align: ["left", "justify", "right"].includes(align) ? align : "left",
      items: type === "summary" ? items.summary : list,
    });
  }

  const oldTemplate = old.template ?? "moderno";
  return {
    id: "", schemaVersion: 2, name: s(old.nome) || t.common.untitled,
    templateId: TEMPLATE_MAP[oldTemplate] ?? "classic",
    settings: { ...defaultSettings(), accent: s(d.accentColor) || OLD_ACCENT[oldTemplate] || "#1F6F5C" },
    personal: {
      ...emptyPersonal(), name: s(c.nome), title: s(c.cargo), email: s(c.email), phone: s(c.telefone),
      location: s(c.cidade), photo: s(c.foto), details,
    },
    sections, createdAt: old.criadoEm ?? now, updatedAt: old.atualizadoEm ?? now,
  };
}
