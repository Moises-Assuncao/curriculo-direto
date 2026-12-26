import { AlertTriangle, ArrowLeft, Check, CloudOff, Download, Loader2, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PdfPreview } from "@/components/PdfPreview";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { repo } from "@/data";
import { useAuth } from "@/data/auth";
import { hasContent, withPlaceholder } from "@/domain/defaults";
import { sampleResume } from "@/domain/sampleData";
import type { ResumeDoc, TemplateId } from "@/domain/types";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { downloadBlob, safeFilename } from "@/lib/download";
import { useDebounced } from "@/lib/useDebounced";
import { TEMPLATE_META, thumbUrl } from "@/pdf/templateMeta";

type LoadState = "loading" | "ready" | "missing";
type SaveState = "saved" | "saving" | "error";

const ACCENTS = [
  { name: "Verde", value: "#0B7554" }, { name: "Azul", value: "#1D4ED8" }, { name: "Grafite", value: "#12181F" },
  { name: "Vinho", value: "#8E2C42" }, { name: "Roxo", value: "#5B3A9E" }, { name: "Laranja", value: "#C2540A" },
];

export default function Editor() {
  const { user } = useAuth();
  const toast = useToast();
  const uid = user!.uid;
  const id = useSearchParams()[0].get("id");

  const [doc, setDoc] = useState<ResumeDoc | null>(null);
  const [load, setLoad] = useState<LoadState>("loading");
  const [save, setSave] = useState<SaveState>("saved");
  const [retry, setRetry] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const latest = useRef<ResumeDoc | null>(null);
  const dirty = useRef(false);

  useEffect(() => { latest.current = doc; }, [doc]);

  useEffect(() => {
    let alive = true;
    setLoad("loading");
    (async () => {
      try {
        const found = id ? await repo.get(uid, id) : null;
        if (!alive) return;
        if (found) { setDoc(found); setLoad("ready"); } else setLoad("missing");
      } catch { if (alive) setLoad("missing"); }
    })();
    return () => { alive = false; };
  }, [uid, id]);

  const edit = useCallback((fn: (d: ResumeDoc) => ResumeDoc) => {
    setDoc((prev) => (prev ? fn(prev) : prev));
    dirty.current = true;
    setSave("saving");
  }, []);

  // Salvamento automático: 1 s depois da última alteração; tenta de novo se falhar.
  const debounced = useDebounced(doc, 1000);
  useEffect(() => {
    if (!debounced || !dirty.current) return;
    let cancelled = false;
    (async () => {
      try {
        await repo.save(uid, debounced);
        if (cancelled) return;
        if (latest.current === debounced) { dirty.current = false; setSave("saved"); }
      } catch {
        if (cancelled) return;
        setSave("error");
        setTimeout(() => setRetry((n) => n + 1), 5000);
      }
    })();
    return () => { cancelled = true; };
  }, [debounced, uid, retry]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const download = async () => {
    if (!doc) return;
    setDownloading(true);
    try {
      const { renderPdfBlob } = await import("@/pdf/render");
      downloadBlob(await renderPdfBlob(doc), `${safeFilename(doc.name)}.pdf`);
    } catch (e) { console.error(e); toast.show(t.editor.downloadError, "error"); }
    setDownloading(false);
  };

  if (load === "loading") return <div className="p-8"><div className="skeleton h-10 w-64" /><div className="skeleton mt-6 aspect-[210/297] max-w-xl" /></div>;
  if (load === "missing" || !doc) {
    return (
      <div className="grid min-h-[60dvh] place-items-center p-8 text-center">
        <div><p className="text-lg font-bold">{t.editor.notFound}</p><Link to="/curriculos" className="mt-3 inline-block font-semibold text-brand-700 hover:underline">{t.resumes.title}</Link></div>
      </div>
    );
  }

  const empty = !hasContent(doc);
  const previewDoc = empty ? withPlaceholder(doc) : doc;

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="sticky top-14 z-20 flex flex-wrap items-center gap-3 border-b border-line bg-bg/95 px-4 py-2 backdrop-blur md:top-0">
        <Link to="/curriculos" className="inline-flex min-h-11 items-center gap-1.5 rounded-field px-2 text-sm font-semibold hover:bg-black/5">
          <ArrowLeft className="size-4" aria-hidden /> <span className="hidden sm:inline">{t.resumes.title}</span>
        </Link>
        <input
          aria-label="Nome do currículo" value={doc.name} maxLength={80}
          onChange={(e) => edit((d) => ({ ...d, name: e.target.value }))}
          className="min-h-11 min-w-0 flex-1 rounded-field border border-transparent bg-transparent px-2 text-lg font-bold outline-none hover:border-line focus:border-brand-600 sm:max-w-sm"
        />
        <span role="status" className="flex items-center gap-1.5 text-sm text-muted">
          {save === "saving" ? <><Loader2 className="size-4 animate-spin" aria-hidden /> {t.editor.saving}</> : null}
          {save === "saved" ? <><Check className="size-4 text-brand-600" aria-hidden /> {t.editor.saved}</> : null}
          {save === "error" ? <><CloudOff className="size-4 text-danger" aria-hidden /> {t.editor.saveError}</> : null}
        </span>
        <Button variant="dark" onClick={download} loading={downloading} className="ml-auto">
          <Download className="size-4" aria-hidden /> {downloading ? t.editor.downloading : t.editor.download}
        </Button>
      </div>

      <div className="grid flex-1 gap-6 p-4 lg:grid-cols-[minmax(300px,400px)_1fr] lg:p-6">
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-card border border-brand-100 bg-brand-50 p-4 text-sm">
            <p className="flex items-center gap-2 font-bold text-brand-700"><Sparkles className="size-4" aria-hidden /> {t.editor.soonTitle}</p>
            <p className="mt-1 text-ink/80">{t.editor.soonText}</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => edit((d) => { const s = sampleResume(d.templateId); return { ...d, personal: s.personal, sections: s.sections }; })}>
              Carregar dados de exemplo (só para testar)
            </Button>
          </section>

          <section className="rounded-card border border-line bg-card p-4">
            <h2 className="font-bold">Modelo</h2>
            <div role="radiogroup" aria-label="Modelo" className="mt-3 grid grid-cols-3 gap-2">
              {TEMPLATE_META.map((m) => (
                <button
                  key={m.id} role="radio" aria-checked={doc.templateId === m.id}
                  onClick={() => edit((d) => ({ ...d, templateId: m.id as TemplateId }))}
                  className={cn("cursor-pointer rounded-field border p-1.5 text-left text-xs transition-colors", doc.templateId === m.id ? "border-brand-600 bg-brand-50 ring-2 ring-brand-600/30" : "border-line hover:border-brand-500")}
                >
                  <img src={thumbUrl(m.id)} alt="" className="w-full rounded-[4px] border border-line" loading="lazy" />
                  <span className="mt-1 block font-semibold">{t.templates[m.id].name}</span>
                </button>
              ))}
            </div>
            {!TEMPLATE_META.find((m) => m.id === doc.templateId)?.atsSafe ? (
              <p className="mt-3 flex items-start gap-1.5 text-xs text-muted"><AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-[#B45309]" aria-hidden /> {t.gallery.atsWarn}</p>
            ) : null}
          </section>

          <section className="rounded-card border border-line bg-card p-4">
            <h2 className="font-bold">Cor de destaque</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {ACCENTS.map((a) => (
                <button
                  key={a.value} aria-label={a.name} aria-pressed={doc.settings.accent.toLowerCase() === a.value.toLowerCase()}
                  onClick={() => edit((d) => ({ ...d, settings: { ...d.settings, accent: a.value } }))}
                  style={{ background: a.value }}
                  className={cn("size-9 cursor-pointer rounded-full border-2 transition-transform hover:scale-110", doc.settings.accent.toLowerCase() === a.value.toLowerCase() ? "border-ink" : "border-transparent")}
                />
              ))}
              <input
                type="color" aria-label="Cor personalizada" value={doc.settings.accent}
                onChange={(e) => edit((d) => ({ ...d, settings: { ...d.settings, accent: e.target.value } }))}
                className="size-9 cursor-pointer rounded-field border border-line bg-transparent p-0.5"
              />
            </div>
          </section>
        </div>

        <div className="min-w-0">
          {empty ? <p className="mb-3 flex items-center gap-2 rounded-field bg-brand-50 px-3 py-2 text-sm text-brand-700"><Sparkles className="size-4 shrink-0" aria-hidden /> {t.editor.placeholderNotice}</p> : null}
          <div className="rounded-card bg-sidebar/70 p-3 sm:p-6">
            <PdfPreview doc={previewDoc} className="mx-auto max-w-[820px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
