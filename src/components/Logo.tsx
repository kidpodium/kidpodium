import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9", className)} aria-hidden="true">
      <defs>
        <linearGradient id="kp-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--primary-glow)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#kp-logo)" />
      <path
        d="M32 9l3.6 7.6 8.2 1-6 5.7 1.5 8.2L32 27.6l-7.3 3.9 1.5-8.2-6-5.7 8.2-1z"
        fill="var(--sun)"
      />
      <path d="M18 36h28l-3 6H21z" fill="white" />
      <rect x="23" y="42" width="18" height="13" rx="2" fill="white" opacity=".85" />
    </svg>
  );
}

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2 rounded-xl" aria-label="KidPodium home">
      <LogoMark />
      <span
        className={cn(
          "font-display text-xl font-semibold tracking-tight",
          onDark ? "text-navy-foreground" : "text-foreground",
        )}
      >
        Kid<span className={onDark ? "text-sun" : "text-primary"}>Podium</span>
      </span>
    </Link>
  );
}
