import type { Settings } from "@/domain/types";

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MONTH_LOOKUP: Record<string, number> = {
  jan: 1, janeiro: 1, fev: 2, fevereiro: 2, mar: 3, marco: 3, "março": 3, abr: 4, abril: 4, mai: 5, maio: 5,
  jun: 6, junho: 6, jul: 7, julho: 7, ago: 8, agosto: 8, set: 9, setembro: 9, out: 10, outubro: 10,
  nov: 11, novembro: 11, dez: 12, dezembro: 12,
};

/** Tenta transformar texto livre ("Jan 2022", "01/2022", "2022") em "YYYY-MM" ou "YYYY". Se não der, devolve o original. */
export function parseLooseDate(raw: string): string {
  const s = (raw ?? "").trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}$/.test(s) || /^\d{4}$/.test(s)) return s;
  let m = s.match(/^(\d{1,2})[\/\-.](\d{4})$/);
  if (m) return `${m[2]}-${m[1].padStart(2, "0")}`;
  m = s.match(/^([A-Za-zçÇ]+)\.?[\s\/\-.]*(?:de\s+)?(\d{4})$/);
  if (m) {
    const mo = MONTH_LOOKUP[m[1].toLowerCase()];
    if (mo) return `${m[2]}-${String(mo).padStart(2, "0")}`;
  }
  return s;
}

export function formatDate(value: string | undefined, format: Settings["dateFormat"] = "short"): string {
  const v = (value ?? "").trim();
  if (!v) return "";
  let m = v.match(/^(\d{4})-(\d{2})$/);
  if (m) {
    if (format === "year") return m[1];
    if (format === "numeric") return `${m[2]}/${m[1]}`;
    return `${MONTHS[Number(m[2]) - 1] ?? m[2]} ${m[1]}`;
  }
  m = v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return v;
}

export function formatRange(start: string, end: string, current: boolean, format: Settings["dateFormat"], presentLabel: string): string {
  const s = formatDate(start, format);
  const e = current ? presentLabel : formatDate(end, format);
  if (s && e) return `${s} – ${e}`;
  return s || e || "";
}

/** "há 5 minutos", "há 2 dias"... */
export function timeAgo(iso: string, texts: { ago: string; justNow: string; minute: string; minutes: string; hour: string; hours: string; day: string; days: string }): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const min = Math.floor(diff / 60_000);
  if (min < 1) return texts.justNow;
  if (min < 60) return `${texts.ago} ${min} ${min === 1 ? texts.minute : texts.minutes}`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${texts.ago} ${h} ${h === 1 ? texts.hour : texts.hours}`;
  const d = Math.floor(h / 24);
  return `${texts.ago} ${d} ${d === 1 ? texts.day : texts.days}`;
}
