import { SECTION_SCHEMAS } from "@/domain/sectionSchemas";
import type { Item, PersonalDetail, ResumeDoc, Section, Settings } from "@/domain/types";
import { formatDate, formatRange } from "@/lib/dates";
import { t } from "@/i18n";

export interface EntryParts {
  title: string;
  subtitle: string;
  location: string;
  dates: string;
  extras: string[];
  description: string;
  link: string;
  level: number;
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Monta as partes de um item a partir do esquema da seção (vale para as 15 seções). */
export function entryParts(section: Section, item: Item, settings: Settings): EntryParts {
  const schema = SECTION_SCHEMAS[section.type];
  const labels = t.sections[section.type].fields as Record<string, string>;
  const parts: EntryParts = { title: "", subtitle: "", location: "", dates: "", extras: [], description: "", link: "", level: 0 };
  let start = "", end = "", date = "", current = false;
  for (const f of schema.fields) {
    const v = item.values[f.key];
    switch (f.role) {
      case "title": parts.title = str(v); break;
      case "subtitle": parts.subtitle = str(v); break;
      case "location": parts.location = str(v); break;
      case "start": start = str(v); break;
      case "end": end = str(v); break;
      case "current": current = v === true; break;
      case "date": date = str(v); break;
      case "description": parts.description = str(v); break;
      case "link": parts.link = str(v); break;
      case "level": parts.level = typeof v === "number" ? v : 0; break;
      case "extra": if (str(v)) parts.extras.push(`${labels[f.key] ?? f.key}: ${str(v)}`); break;
      default: break;
    }
  }
  parts.dates = date ? formatDate(date, settings.dateFormat) : formatRange(start, end, current, settings.dateFormat, t.common.present);
  return parts;
}

export const hasValues = (item: Item) => Object.values(item.values).some((v) => typeof v === "string" && v.trim().length > 0);

/** Só seções com itens visíveis e preenchidos entram no PDF. */
export function visibleSections(doc: ResumeDoc): Section[] {
  return doc.sections
    .map((s) => ({ ...s, items: s.items.filter((i) => i.visible && hasValues(i)) }))
    .filter((s) => s.items.length > 0);
}

export interface ContactItem { text: string; href?: string }

const withProtocol = (u: string) => (/^(https?:|mailto:|tel:)/i.test(u) ? u : `https://${u}`);

export function detailToContact(d: PersonalDetail): ContactItem {
  const value = d.value.trim();
  if (d.kind === "linkedin" || d.kind === "website") return { text: value.replace(/^https?:\/\//i, ""), href: withProtocol(value) };
  if (d.kind === "cnh") return { text: `${t.details.cnh} ${value}` };
  return { text: `${t.details[d.kind]}: ${value}` };
}

export function contactItems(doc: ResumeDoc): ContactItem[] {
  const p = doc.personal;
  const out: ContactItem[] = [];
  for (const key of p.contactOrder) {
    const v = p[key].trim();
    if (!v) continue;
    out.push({ text: v, href: key === "email" ? `mailto:${v}` : key === "phone" ? `tel:${v.replace(/\s/g, "")}` : undefined });
  }
  for (const d of p.details) if (d.value.trim()) out.push(detailToContact(d));
  return out;
}

export const levelLabel = (level: number) => t.levels[Math.min(Math.max(level, 1), 5) - 1] ?? "";

export const linkHref = withProtocol;

/** Escurece uma cor hexadecimal (0 = igual, 1 = preto). */
export function shade(hex: string, amount: number): string {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return "#12181f";
  const [r, g, b] = [m[1], m[2], m[3]].map((x) => Math.round(parseInt(x, 16) * (1 - amount)));
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

/** Mistura uma cor com branco (0 = igual, 1 = branco). */
export function tint(hex: string, amount: number): string {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return "#eef1ed";
  const [r, g, b] = [m[1], m[2], m[3]].map((x) => Math.round(parseInt(x, 16) + (255 - parseInt(x, 16)) * amount));
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}
