import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/** Campo com rótulo sempre visível (nunca só placeholder). */
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field({ label, error, className, id, ...rest }, ref) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-1 block text-sm font-medium">{label}</label>
      <input
        ref={ref} id={fieldId} aria-invalid={Boolean(error)} aria-describedby={error ? `${fieldId}-err` : undefined}
        className={cn("min-h-11 w-full rounded-field border bg-card px-3 text-base outline-none transition-colors focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20", error ? "border-danger" : "border-line")}
        {...rest}
      />
      {error ? <p id={`${fieldId}-err`} className="mt-1 text-sm text-danger">{error}</p> : null}
    </div>
  );
});
