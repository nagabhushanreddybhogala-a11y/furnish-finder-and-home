import { Minus, Plus } from "lucide-react";

import { MAX_QUANTITY } from "@/lib/cart";

const stepButton =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 1,
}: {
  value: number;
  onChange: (next: number) => void;
  /** Names the product for screen readers, e.g. "Haven 3-Seater Sofa". */
  label: string;
  min?: number;
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-border bg-card p-0.5">
      <button
        type="button"
        className={stepButton}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease quantity of ${label}`}
      >
        <Minus className="size-4" />
      </button>
      <span className="w-9 text-center text-sm font-medium tabular-nums" aria-label={`Quantity of ${label}`}>
        {value}
      </span>
      <button
        type="button"
        className={stepButton}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
        aria-label={`Increase quantity of ${label}`}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
