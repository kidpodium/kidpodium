import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Coins, LogOut, UserRound, UserRoundPen } from "lucide-react";

import { Logo } from "@/components/Logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { coinAwardsOptions } from "@/lib/coin-awards";
import { coinBalance } from "@/lib/coins";

const NAV = [
  { to: "/debates", label: "Debate Arena" },
  { to: "/storytelling", label: "Storytelling Studio" },
  { to: "/speech-coach", label: "AI Speech Coach" },
] as const;

const navLinkClass =
  "rounded-full px-3 py-2 text-sm font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground";
const navLinkActive = { className: "bg-secondary text-secondary-foreground" };

const profileButtonClass =
  "flex size-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-colors hover:bg-secondary/70 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function SiteHeader() {
  const { user, profile, parent } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: awards } = useQuery({
    ...coinAwardsOptions(user?.id ?? ""),
    enabled: !!user && !!profile,
  });

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  const initial = (parent?.full_name ?? profile?.full_name)?.trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Activities">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} className={navLinkClass} activeProps={navLinkActive}>
              {item.label}
            </Link>
          ))}
        </nav>
        {user ? (
          <div className="flex shrink-0 items-center gap-2">
            {awards ? (
              <Link
                to="/coins"
                className="flex h-11 items-center gap-1.5 rounded-full bg-sun px-3 font-extrabold text-sun-foreground transition-opacity hover:opacity-85 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Your coins: ${coinBalance(awards)}`}
              >
                <Coins className="size-5" aria-hidden />
                <span data-testid="coin-balance">{coinBalance(awards)}</span>
              </Link>
            ) : null}
            <DropdownMenu>
              <DropdownMenuTrigger className={profileButtonClass} aria-label="Your account">
                {initial ? (
                  <span className="font-display text-lg font-semibold">{initial}</span>
                ) : (
                  <UserRound className="size-5" />
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="min-w-0">
                  <p className="truncate">{parent?.full_name ?? profile?.full_name ?? "Welcome!"}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to={parent ? "/dashboard" : "/profile-setup"}>
                    <UserRoundPen />
                    {parent ? "Parent dashboard" : profile ? "My profile" : "Finish my profile"}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => void handleSignOut()}>
                  <LogOut />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <Link to="/auth" className={profileButtonClass} aria-label="Sign in">
            <UserRound className="size-5" />
          </Link>
        )}
      </div>
      <nav
        className="flex gap-1 overflow-x-auto border-t px-3 py-1.5 md:hidden"
        aria-label="Activities"
      >
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`${navLinkClass} shrink-0`}
            activeProps={navLinkActive}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
