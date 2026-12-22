import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("size-9 shrink-0", className)}
      role="img"
      aria-label="KrishiHaat logo"
    >
      <rect width="64" height="64" rx="14" fill="#244C35" />
      <path
        d="M32 34C24 34 18 28 18 20c8 0 14 6 14 14Z"
        fill="#D5E2C4"
      />
      <path
        d="M32 28c8 0 14-6 14-14-8 0-14 6-14 14Z"
        fill="#E99A48"
      />
      <path
        d="M32 48V32"
        stroke="#F5F1E7"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="18" y="46" width="28" height="4" rx="2" fill="#F5F1E7" />
    </svg>
  );
}

export function Logo({
  className,
  markClassName,
  textClassName = "text-primary",
}: {
  className?: string;
  markClassName?: string;
  textClassName?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={markClassName} />
      <span
        className={cn(
          "font-heading text-xl font-semibold tracking-logo",
          textClassName,
        )}
      >
        KrishiHaat
      </span>
    </span>
  );
}
