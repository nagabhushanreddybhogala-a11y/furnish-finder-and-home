import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Price({
  price,
  mrp,
  className,
}: {
  price: number;
  mrp?: number | undefined;
  className?: string;
}) {
  const saving = mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2", className)}>
      <span className="font-semibold text-foreground">{formatINR(price)}</span>
      {mrp && saving > 0 ? (
        <>
          <span className="text-[0.8em] text-muted-foreground line-through">{formatINR(mrp)}</span>
          <span className="text-[0.8em] font-medium text-wood">{saving}% off</span>
        </>
      ) : null}
    </span>
  );
}
