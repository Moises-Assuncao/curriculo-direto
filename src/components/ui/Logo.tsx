import { t } from "@/i18n";

/** Logo completa (símbolo + nome) ou só o símbolo. */
export function Logo({ compact = false, className = "h-9" }: { compact?: boolean; className?: string }) {
  return compact
    ? <img src="/icon.png" alt={t.brand.name} className={className} width={36} height={36} />
    : <img src="/logo.png" alt={t.brand.name} className={className} />;
}
