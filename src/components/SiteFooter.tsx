import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/Logo";

const linkClass = "text-sm text-navy-muted transition-colors hover:text-navy-foreground";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo onDark />
          <p className="max-w-xs text-sm text-navy-muted">
            A safe stage where young voices learn to think, speak and shine.
          </p>
        </div>
        <nav className="flex flex-col gap-2" aria-label="Activities">
          <h3 className="mb-1 text-sm font-semibold">Activities</h3>
          <Link to="/debates" className={linkClass}>
            Debate Arena
          </Link>
          <Link to="/storytelling" className={linkClass}>
            Storytelling Studio
          </Link>
          <Link to="/speech-coach" className={linkClass}>
            AI Speech Coach
          </Link>
        </nav>
        <nav className="flex flex-col gap-2" aria-label="For parents">
          <h3 className="mb-1 text-sm font-semibold">For parents</h3>
          <Link to="/parents" className={linkClass}>
            Parent resources
          </Link>
          <Link to="/safety" className={linkClass}>
            Safety
          </Link>
        </nav>
        <nav className="flex flex-col gap-2" aria-label="Company">
          <h3 className="mb-1 text-sm font-semibold">Company</h3>
          <Link to="/about" className={linkClass}>
            About KidPodium
          </Link>
        </nav>
      </div>
      <div className="border-t border-navy-foreground/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-navy-muted">
          © {new Date().getFullYear()} KidPodium. Made for curious kids and the grown-ups who cheer
          them on.
        </p>
      </div>
    </footer>
  );
}
