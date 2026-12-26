import * as Dialog from "@radix-ui/react-dialog";
import { Download, FileText, LogOut, Mail, Menu as MenuIcon, Briefcase, Trash2, X, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { authErrorMessage, useAuth } from "@/data/auth";
import { repo } from "@/data";
import { t } from "@/i18n";
import { downloadBlob } from "@/lib/download";
import { cn } from "@/lib/cn";
import { Button } from "./ui/Button";
import { Field } from "./ui/Field";
import { Logo } from "./ui/Logo";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from "./ui/Menu";
import { Modal } from "./ui/Modal";
import { useToast } from "./ui/Toast";

interface NavDef { to: string; label: string; icon: LucideIcon; soon?: boolean; match: (path: string) => boolean }
const NAV: NavDef[] = [
  { to: "/curriculos", label: t.nav.resume, icon: FileText, match: (p) => p.startsWith("/curriculos") || p.startsWith("/editor") },
  { to: "#", label: t.nav.cover, icon: Mail, soon: true, match: () => false },
  { to: "#", label: t.nav.jobs, icon: Briefcase, soon: true, match: () => false },
];

function AccountMenu({ expanded }: { expanded: boolean }) {
  const { user, signOut, deleteAccount, hasPassword } = useAuth();
  const toast = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!user) return null;
  const initial = (user.name ?? user.email ?? "?").trim().charAt(0).toUpperCase();

  const exportData = async () => {
    try {
      const list = await repo.list(user.uid);
      const all = await Promise.all(list.map((r) => repo.get(user.uid, r.id)));
      downloadBlob(new Blob([JSON.stringify(all.filter(Boolean), null, 2)], { type: "application/json" }), "meus-curriculos.json");
    } catch { toast.show(t.common.genericError, "error"); }
  };

  const doDelete = async () => {
    setBusy(true); setError("");
    try { await deleteAccount(password); }
    catch (e) { setError(authErrorMessage(e)); setBusy(false); }
  };

  return (
    <>
      <Menu>
        <MenuTrigger asChild>
          <button className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-field p-2 text-left hover:bg-black/5" aria-label={t.nav.account}>
            {user.photoURL
              ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-9 shrink-0 rounded-full" />
              : <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-600 font-bold text-white">{initial}</span>}
            <span className={cn("min-w-0 flex-1", expanded ? "block" : "hidden xl:block")}>
              <span className="block truncate text-sm font-semibold">{user.name ?? t.nav.account}</span>
              <span className="block truncate text-xs text-muted">{user.email ?? ""}</span>
            </span>
          </button>
        </MenuTrigger>
        <MenuContent align="start" side="top">
          <MenuLabel>{user.email ?? user.name}</MenuLabel>
          <MenuItem icon={<Download className="size-4" aria-hidden />} onSelect={exportData}>Exportar meus dados</MenuItem>
          <MenuItem icon={<LogOut className="size-4" aria-hidden />} onSelect={() => void signOut()}>{t.nav.signOut}</MenuItem>
          <MenuSeparator />
          <MenuItem danger icon={<Trash2 className="size-4" aria-hidden />} onSelect={() => setConfirmDelete(true)}>Excluir minha conta</MenuItem>
        </MenuContent>
      </Menu>

      <Modal
        open={confirmDelete} onOpenChange={setConfirmDelete} title="Excluir sua conta?"
        description="Todos os seus currículos serão apagados para sempre. Antes, considere exportar seus dados."
        footer={<>
          <Button variant="outline" onClick={() => setConfirmDelete(false)}>{t.common.cancel}</Button>
          <Button variant="danger" loading={busy} onClick={doDelete}>Excluir tudo</Button>
        </>}
      >
        {hasPassword ? <Field label="Confirme sua senha" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /> : <p className="text-sm text-muted">Vamos pedir para você entrar com o Google de novo, só para confirmar que é você.</p>}
        {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      </Modal>
    </>
  );
}

function SidebarBody({ expanded, onNavigate }: { expanded: boolean; onNavigate?: () => void }) {
  const { pathname } = useLocation();
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 items-center px-4", expanded ? "" : "justify-center xl:justify-start")}>
        <span className={cn(expanded ? "hidden" : "xl:hidden")}><Logo compact className="size-9" /></span>
        <span className={cn(expanded ? "block" : "hidden xl:block")}><Logo className="h-9" /></span>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-2" aria-label={t.nav.menu}>
        {NAV.map((item) => {
          const active = item.match(pathname);
          const content = (
            <>
              <item.icon className="size-5 shrink-0" aria-hidden />
              <span className={cn("flex-1 truncate", expanded ? "block" : "hidden xl:block")}>{item.label}</span>
              {item.soon ? <span className={cn("rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-semibold text-muted", expanded ? "block" : "hidden xl:block")}>{t.nav.soon}</span> : null}
            </>
          );
          const cls = cn("flex min-h-11 items-center gap-3 rounded-field px-3 text-sm font-semibold", expanded ? "" : "justify-center xl:justify-start", active ? "bg-card text-brand-700 shadow-soft" : "text-ink/80 hover:bg-black/5", item.soon && "cursor-not-allowed opacity-60 hover:bg-transparent");
          return item.soon
            ? <div key={item.label} className={cls} aria-disabled="true" title={`${item.label} — ${t.nav.soon}`}>{content}</div>
            : <NavLink key={item.label} to={item.to} className={cls} onClick={onNavigate} aria-current={active ? "page" : undefined}>{content}</NavLink>;
        })}
      </nav>
      <div className="border-t border-line p-3"><AccountMenu expanded={expanded} /></div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh md:flex">
      <aside className="sticky top-0 hidden h-dvh shrink-0 bg-sidebar md:block md:w-[76px] xl:w-[264px]">
        <SidebarBody expanded={false} />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-sidebar px-3 md:hidden">
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <button aria-label={t.nav.openMenu} className="grid size-11 place-items-center rounded-field hover:bg-black/5"><MenuIcon className="size-6" aria-hidden /></button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="overlay fixed inset-0 z-50 bg-ink/50" />
            <Dialog.Content className="drawer fixed inset-y-0 left-0 z-50 w-72 bg-sidebar shadow-soft" aria-describedby={undefined}>
              <Dialog.Title className="sr-only">{t.nav.menu}</Dialog.Title>
              <Dialog.Close aria-label={t.nav.closeMenu} className="absolute right-2 top-3 grid size-10 place-items-center rounded-field hover:bg-black/5"><X className="size-5" aria-hidden /></Dialog.Close>
              <SidebarBody expanded onNavigate={() => setOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <Logo className="h-8" />
      </header>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
