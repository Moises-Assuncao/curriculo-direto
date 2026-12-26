import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface ToastApi { show(message: string, tone?: "ok" | "error"): void }
const ToastContext = createContext<ToastApi>({ show: () => undefined });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string; tone: "ok" | "error" } | null>(null);
  const show = useCallback((message: string, tone: "ok" | "error" = "ok") => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => setToast((cur) => (cur?.id === id ? null : cur)), 4000);
  }, []);
  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
        {toast ? (
          <div
            key={toast.id}
            style={{ animation: "toast-in 0.2s ease-out" }}
            className={`pointer-events-auto rounded-field px-4 py-3 text-sm font-medium text-white shadow-soft ${toast.tone === "error" ? "bg-danger" : "bg-ink"}`}
          >
            {toast.message}
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
