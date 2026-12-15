import { cn } from "@/lib/utils";

/** FurnishFusion mark: an "F" drawn as a chair, plus the wordmark. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 64 64" className="size-8 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="16" className="fill-primary" />
        <path
          d="M22 48V17h22M22 32h16M42 32v16"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-primary-foreground"
        />
      </svg>
      <span className="font-display text-2xl font-semibold tracking-tight">
        Furnish<span className="text-wood">Fusion</span>
      </span>
    </span>
  );
}
