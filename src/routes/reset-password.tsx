import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { Logo } from "@/components/Logo";
import { SetPassword } from "@/components/SetPassword";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset your password | KidPodium" },
      { name: "description", content: "Choose a new password for your KidPodium account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen flex-col items-center bg-soft-gradient px-4 py-10">
      <Logo />
      <div className="mt-8 w-full max-w-md rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
        {isLoading ? (
          <p className="py-10 text-center text-muted-foreground">Just a moment…</p>
        ) : user ? (
          <SetPassword
            heading="Choose a new password"
            onDone={() => void navigate({ to: "/auth", replace: true })}
          />
        ) : (
          <div className="space-y-4 text-center">
            <h1 className="text-2xl font-semibold">This link has expired</h1>
            <p className="text-muted-foreground">
              Go back to sign in and tap “Forgot password?” to get a new link.
            </p>
            <Link to="/auth" className="font-bold text-primary hover:underline">
              Back to sign in
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
