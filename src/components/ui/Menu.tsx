import * as Dropdown from "@radix-ui/react-dropdown-menu";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Menu = Dropdown.Root;
export const MenuTrigger = Dropdown.Trigger;

export function MenuContent({ children, align = "end", side }: { children: ReactNode; align?: "start" | "end" | "center"; side?: "top" | "bottom" | "left" | "right" }) {
  return (
    <Dropdown.Portal>
      <Dropdown.Content align={align} side={side} sideOffset={6} className="menu z-50 min-w-48 rounded-card border border-line bg-card p-1 shadow-soft">
        {children}
      </Dropdown.Content>
    </Dropdown.Portal>
  );
}

export function MenuItem({ children, onSelect, danger, icon }: { children: ReactNode; onSelect?: () => void; danger?: boolean; icon?: ReactNode }) {
  return (
    <Dropdown.Item
      onSelect={onSelect}
      className={cn("flex min-h-10 cursor-pointer items-center gap-2 rounded-field px-3 text-sm outline-none data-[highlighted]:bg-brand-50", danger && "text-danger data-[highlighted]:bg-danger/10")}
    >
      {icon}{children}
    </Dropdown.Item>
  );
}

export const MenuSeparator = () => <Dropdown.Separator className="my-1 h-px bg-line" />;
export const MenuLabel = ({ children }: { children: ReactNode }) => <div className="px-3 py-2 text-xs text-muted">{children}</div>;
