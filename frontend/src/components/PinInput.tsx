import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export const PIN_LENGTH = 4;

/**
 * Four boxes over one real input, so the phone shows its number pad, paste works, and screen
 * readers hear a single field. Calls onComplete as soon as the fourth digit is typed.
 */
export function PinInput({
  value,
  onChange,
  onComplete,
  label,
  disabled = false,
  invalid = false,
  autoFocus = false,
}: {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  label: string;
  disabled?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && !disabled) ref.current?.focus();
  }, [autoFocus, disabled]);

  return (
    <div className="group relative mx-auto w-fit">
      <input
        ref={ref}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        aria-label={label}
        aria-invalid={invalid || undefined}
        maxLength={PIN_LENGTH}
        disabled={disabled}
        value={value}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, "").slice(0, PIN_LENGTH);
          onChange(next);
          if (next.length === PIN_LENGTH) onComplete?.(next);
        }}
        // Transparent but on top: taps on the boxes land in the real input.
        className="absolute inset-0 z-10 h-full w-full cursor-pointer text-transparent caret-transparent opacity-0 disabled:cursor-not-allowed"
      />
      <div className="flex gap-3" aria-hidden>
        {Array.from({ length: PIN_LENGTH }, (_, i) => {
          const filled = i < value.length;
          const current = i === Math.min(value.length, PIN_LENGTH - 1);
          return (
            <span
              key={i}
              className={cn(
                "grid h-14 w-12 place-items-center rounded-xl border-2 bg-background transition-colors",
                invalid
                  ? "border-red-500"
                  : current
                    ? "border-border group-focus-within:border-primary"
                    : "border-border",
                filled && !invalid && "border-primary/60",
                disabled && "opacity-50",
              )}
            >
              {filled && <span className="h-3 w-3 rounded-full bg-foreground" />}
            </span>
          );
        })}
      </div>
    </div>
  );
}
