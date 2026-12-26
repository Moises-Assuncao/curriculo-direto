import { Copy, MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { repo } from "@/data";
import { useAuth } from "@/data/auth";
import type { ResumeSummary } from "@/domain/types";
import { t } from "@/i18n";
import { timeAgo } from "@/lib/dates";
import { thumbUrl } from "@/pdf/templateMeta";

export default function Resumes() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const uid = user!.uid;
  const [items, setItems] = useState<ResumeSummary[] | null>(null);
  const [renaming, setRenaming] = useState<ResumeSummary | null>(null);
  const [newName, setNewName] = useState("");
  const [deleting, setDeleting] = useState<ResumeSummary | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setItems(await repo.list(uid)); }
    catch { toast.show(t.common.unavailable, "error"); setItems([]); }
  }, [uid, toast]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const imported = await repo.importLegacy(uid);
        if (alive && imported > 0) toast.show(t.resumes.migrated);
      } catch (e) { console.error(e); }
      if (alive) await load();
    })();
    return () => { alive = false; };
  }, [uid, load, toast]);

  const rename = async () => {
    if (!renaming || !newName.trim()) return;
    setBusy(true);
    try {
      const full = await repo.get(uid, renaming.id);
      if (full) await repo.save(uid, { ...full, name: newName.trim() });
      setRenaming(null); await load();
    } catch { toast.show(t.common.genericError, "error"); }
    setBusy(false);
  };

  const duplicate = async (r: ResumeSummary) => {
    try {
      const full = await repo.get(uid, r.id);
      if (!full) return;
      const now = new Date().toISOString();
      const copy = await repo.create(uid, { ...full, name: `${full.name} ${t.common.copySuffix}`, createdAt: now, updatedAt: now });
      await load();
      navigate(`/editor?id=${copy.id}`);
    } catch { toast.show(t.common.genericError, "error"); }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try { await repo.remove(uid, deleting.id); setDeleting(null); await load(); }
    catch { toast.show(t.common.genericError, "error"); }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="text-3xl font-extrabold">{t.resumes.title}</h1>
      <p className="mt-1 text-muted">{t.resumes.subtitle}</p>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
        <Link to="/curriculos/novo" className="group grid aspect-[210/297] place-items-center rounded-card border-2 border-dashed border-line bg-card/50 text-center transition-colors hover:border-brand-600 hover:bg-brand-50">
          <span>
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand-gradient text-white shadow-soft transition-transform group-hover:scale-110"><Plus className="size-6" aria-hidden /></span>
            <span className="mt-3 block font-bold">{t.resumes.newCard}</span>
          </span>
        </Link>

        {items === null
          ? Array.from({ length: 3 }, (_, i) => <div key={i} className="skeleton aspect-[210/297]" aria-hidden />)
          : items.map((r) => (
              <div key={r.id} className="group relative">
                <Link to={`/editor?id=${r.id}`} className="block rounded-card border border-line bg-card p-2 shadow-soft transition-transform hover:-translate-y-1">
                  <div className="relative aspect-[210/297] overflow-hidden rounded-field bg-bg">
                    <img src={thumbUrl(r.templateId)} alt="" loading="lazy" className="size-full object-cover object-top opacity-80 blur-[1.5px]" />
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-card to-transparent" aria-hidden />
                    <span className="absolute left-2 top-2 rounded-full bg-card/90 px-2 py-0.5 text-[11px] font-bold">{t.resumes.format}</span>
                  </div>
                  <div className="px-1 pb-1 pt-3">
                    <p className="truncate font-bold">{r.name || t.common.untitled}</p>
                    <p className="text-xs text-muted">{t.resumes.edited} {timeAgo(r.updatedAt, t.resumes)}</p>
                  </div>
                </Link>
                <Menu>
                  <MenuTrigger asChild>
                    <button aria-label={`Ações de ${r.name}`} className="absolute right-3 top-3 grid size-9 cursor-pointer place-items-center rounded-full bg-card/95 shadow-soft hover:bg-brand-50">
                      <MoreVertical className="size-4" aria-hidden />
                    </button>
                  </MenuTrigger>
                  <MenuContent>
                    <MenuItem icon={<Pencil className="size-4" aria-hidden />} onSelect={() => navigate(`/editor?id=${r.id}`)}>{t.common.edit}</MenuItem>
                    <MenuItem icon={<Pencil className="size-4" aria-hidden />} onSelect={() => { setRenaming(r); setNewName(r.name); }}>{t.common.rename}</MenuItem>
                    <MenuItem icon={<Copy className="size-4" aria-hidden />} onSelect={() => void duplicate(r)}>{t.common.duplicate}</MenuItem>
                    <MenuItem danger icon={<Trash2 className="size-4" aria-hidden />} onSelect={() => setDeleting(r)}>{t.common.delete}</MenuItem>
                  </MenuContent>
                </Menu>
              </div>
            ))}
      </div>

      {items?.length === 0 ? <p className="mt-8 text-center text-muted">{t.resumes.empty}</p> : null}

      <Modal
        open={Boolean(renaming)} onOpenChange={(o) => !o && setRenaming(null)} title={t.common.rename}
        footer={<><Button variant="outline" onClick={() => setRenaming(null)}>{t.common.cancel}</Button><Button loading={busy} onClick={rename}>{t.common.save}</Button></>}
      >
        <form onSubmit={(e) => { e.preventDefault(); void rename(); }}>
          <Field label={t.resumes.renamePrompt} value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus maxLength={80} />
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)} onOpenChange={(o) => !o && setDeleting(null)} title={t.resumes.deleteTitle}
        description={`"${deleting?.name ?? ""}". ${t.resumes.deleteText}`}
        footer={<><Button variant="outline" onClick={() => setDeleting(null)}>{t.common.cancel}</Button><Button variant="danger" loading={busy} onClick={remove}>{t.common.delete}</Button></>}
      />
    </div>
  );
}
