import { AlertTriangle, FileUp } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { repo } from "@/data";
import { useAuth } from "@/data/auth";
import { newResume } from "@/domain/defaults";
import type { TemplateId } from "@/domain/types";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { TEMPLATE_META, thumbUrl, type TemplateCategory } from "@/pdf/templateMeta";

type Filter = "all" | TemplateCategory;
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: t.gallery.filterAll }, { id: "simple", label: t.gallery.filterSimple },
  { id: "modern", label: t.gallery.filterModern }, { id: "creative", label: t.gallery.filterCreative },
];

export default function Gallery() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>("all");
  const [creating, setCreating] = useState<TemplateId | null>(null);
  const shown = useMemo(() => TEMPLATE_META.filter((m) => filter === "all" || m.category === filter), [filter]);

  const choose = async (id: TemplateId) => {
    if (!user || creating) return;
    setCreating(id);
    try {
      const existing = await repo.list(user.uid);
      const names = new Set(existing.map((r) => r.name));
      let name: string = t.gallery.defaultName;
      for (let n = 2; names.has(name); n++) name = `${t.gallery.defaultName} ${n}`;
      const created = await repo.create(user.uid, newResume(id, name));
      navigate(`/editor?id=${created.id}`);
    } catch {
      toast.show(t.common.unavailable, "error");
      setCreating(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold">{t.gallery.title}</h1>
          <p className="mt-1 text-muted">{t.gallery.subtitle}</p>
        </div>
        <Button variant="outline" disabled title={t.gallery.importSoon}><FileUp className="size-4" aria-hidden /> {t.gallery.importExisting} <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px]">{t.gallery.importSoon}</span></Button>
      </div>

      <div role="tablist" aria-label="Categorias de modelos" className="mt-8 flex gap-1 overflow-x-auto rounded-field bg-sidebar p-1 sm:w-fit">
        {FILTERS.map((f) => (
          <button
            key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
            className={cn("min-h-10 shrink-0 cursor-pointer rounded-[6px] px-4 text-sm font-semibold transition-colors", filter === f.id ? "bg-card text-brand-700 shadow-soft" : "text-ink/70 hover:text-ink")}
          >{f.label}</button>
        ))}
      </div>

      {shown.length === 0 ? <p className="mt-10 text-muted">{t.gallery.noResults}</p> : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((m) => {
            const info = t.templates[m.id];
            const loading = creating === m.id;
            return (
              <button
                key={m.id} onClick={() => choose(m.id)} disabled={Boolean(creating)} aria-label={`${t.gallery.use}: ${info.name}`}
                className="group cursor-pointer rounded-card border border-line bg-card p-3 text-left shadow-soft transition-transform duration-200 hover:-translate-y-1 disabled:cursor-wait disabled:opacity-70"
              >
                <div className="relative overflow-hidden rounded-field border border-line">
                  <img src={thumbUrl(m.id)} alt={`Miniatura do modelo ${info.name}`} width={520} height={735} loading="lazy" className="w-full" />
                  <div className="absolute inset-0 grid place-items-center bg-ink/55 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="rounded-field bg-card px-4 py-2 text-sm font-bold">{loading ? t.common.loading : t.gallery.use}</span>
                  </div>
                </div>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold">{info.name}</p>
                    <p className="text-sm text-muted">{info.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">{t.categories[m.category]}</span>
                </div>
                {!m.atsSafe ? <p className="mt-2 flex items-start gap-1.5 text-xs text-muted"><AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-[#B45309]" aria-hidden /> {t.gallery.atsWarn}</p> : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
