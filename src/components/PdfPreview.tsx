import { useEffect, useRef, useState } from "react";
import type { ResumeDoc } from "@/domain/types";
import { t } from "@/i18n";
import { useDebounced } from "@/lib/useDebounced";

type State = "loading" | "ready" | "error";

/**
 * Pré-visualização: gera o PDF com o mesmo motor do download e desenha as páginas em canvas.
 * (iframe de PDF não funciona bem no iPhone, por isso canvas.)
 */
export function PdfPreview({ doc, className }: { doc: ResumeDoc; className?: string }) {
  const debounced = useDebounced(doc, 450);
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("loading");
  const [zoomed, setZoomed] = useState(false);
  const [width, setWidth] = useState(0);
  const run = useRef(0);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;
    const token = ++run.current;
    let cancelled = false;
    (async () => {
      try {
        const [{ renderPdfBlob }, pdfjs, worker] = await Promise.all([
          import("@/pdf/render"),
          import("pdfjs-dist"),
          import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
        ]);
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        const blob = await renderPdfBlob(debounced);
        if (cancelled || token !== run.current) return;
        const pdfDoc = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
        const target = host.current;
        if (!target || cancelled || token !== run.current) return;

        const pages: HTMLCanvasElement[] = [];
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssWidth = zoomed ? width * 1.6 : width;
        for (let n = 1; n <= pdfDoc.numPages; n++) {
          const page = await pdfDoc.getPage(n);
          const base = page.getViewport({ scale: 1 });
          const scale = (cssWidth / base.width) * dpr;
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.style.width = `${cssWidth}px`;
          canvas.style.height = `${(cssWidth / base.width) * base.height}px`;
          canvas.className = "block bg-white shadow-soft";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", `Página ${n} de ${pdfDoc.numPages} do currículo`);
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;
          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
          pages.push(canvas);
        }
        if (cancelled || token !== run.current) return;
        target.replaceChildren(...pages);
        setState("ready");
      } catch (e) {
        console.error(e);
        if (!cancelled && token === run.current) setState("error");
      }
    })();
    return () => { cancelled = true; };
  }, [debounced, width, zoomed]);

  return (
    <div className={className}>
      <div className="relative">
        {state === "loading" ? <div className="skeleton absolute inset-0 aspect-[210/297] w-full" aria-hidden /> : null}
        {state === "error" ? <p role="alert" className="rounded-card bg-danger/10 p-4 text-sm text-danger">{t.editor.downloadError}</p> : null}
        <div
          ref={host}
          onClick={() => setZoomed((z) => !z)}
          title={t.editor.zoomHint}
          className={`flex flex-col gap-4 ${zoomed ? "cursor-zoom-out overflow-auto" : "cursor-zoom-in"}`}
        />
      </div>
    </div>
  );
}
