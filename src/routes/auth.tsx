import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/Logo";
import { SetPassword } from "@/components/SetPassword";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

const CODE_LENGTH = 6;

export const Route = createFileRoute("/auth")({
  validateSearch: (search): { mode?: "signup" } =>
    search["mode"] === "signup" ? { mode: "signup" } : {},
  head: () => ({
    meta: [
      { title: "Sign in or join | KidPodium" },
      { name: "description", content: "Join KidPodium for free or sign in to your account." },
      { property: "og:title", content: "Sign in or join | KidPodium" },
      { property: "og:description", content: "Join KidPodium for free or sign in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const { user, profile, hasPassword, isLoading, profileLoading } = useAuth();

  // Once the account is complete, move on: profile first, then the homepage.
  useEffect(() => {
    if (!user || !hasPassword || profileLoading) return;
    void navigate({ to: profile ? "/" : "/profile-setup", replace: true });
  }, [user, hasPassword, profile, profileLoading, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center bg-soft-gradient px-4 py-10">
      <Logo />
      <div className="mt-8 w-full max-w-md rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
        {isLoading || (user && hasPassword) ? (
          <p className="py-10 text-center text-muted-foreground">Just a moment…</p>
        ) : user ? (
          <SetPassword />
        ) : (
          <Tabs defaultValue={mode === "signup" ? "signup" : "signin"}>
            <TabsList className="grid h-11 w-full grid-cols-2 rounded-full">
              <TabsTrigger value="signin" className="h-9 rounded-full font-bold">
                Sign in
              </TabsTrigger>
              <TabsTrigger value="signup" className="h-9 rounded-full font-bold">
                Join free
              </TabsTrigger>
            </TabsList>
            <TabsContent value="signin" className="pt-4">
              <SignIn />
            </TabsContent>
            <TabsContent value="signup" className="pt-4">
              <SignUp />
            </TabsContent>
          </Tabs>
        )}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        <Link to="/" className="font-bold text-primary hover:underline">
          Back to homepage
        </Link>
      </p>
    </div>
  );
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) toast.error("That email and password don't match. Please try again.");
  }

  async function forgot() {
    if (!email.trim()) {
      toast.info("Type your email above first, then tap “Forgot password?”");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error("We couldn't send the reset email. Please try again in a minute.");
    else toast.success("Check your email for a link to reset your password.");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h1 className="text-2xl font-semibold">Welcome back!</h1>
      <div className="space-y-2">
        <Label htmlFor="signin-email" className="font-bold">
          Email
        </Label>
        <Input
          id="signin-email"
          type="email"
          className="h-11"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="signin-password" className="font-bold">
          Password
        </Label>
        <Input
          id="signin-password"
          type="password"
          className="h-11"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </Button>
      <button
        type="button"
        onClick={() => void forgot()}
        className="mx-auto block min-h-11 px-3 text-sm font-bold text-primary hover:underline"
      >
        Forgot password?
      </button>
    </form>
  );
}

function SignUp() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendCode(address: string) {
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: address,
      options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/auth` },
    });
    setBusy(false);
    if (error) {
      toast.error("We couldn't send the email. Please wait a minute and try again.");
      return;
    }
    setSentTo(address);
    setCode("");
    toast.success("Email sent! Check your inbox.");
  }

  async function verify(event: FormEvent) {
    event.preventDefault();
    if (!sentTo) return;
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({ email: sentTo, token: code, type: "email" });
    setBusy(false);
    if (error) toast.error("That code isn't right or has expired. Try again or resend it.");
  }

  if (!sentTo) {
    return (
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void sendCode(email.trim());
        }}
      >
        <div>
          <h1 className="text-2xl font-semibold">Join KidPodium</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            It's free. We'll email you a code to check it's really you.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="signup-email" className="font-bold">
            Email
          </Label>
          <Input
            id="signup-email"
            type="email"
            className="h-11"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>
          {busy ? "Sending…" : "Send my code"}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={verify} className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Check your email</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          We sent an email to <span className="font-bold text-foreground">{sentTo}</span>. Type the{" "}
          {CODE_LENGTH}-digit code from it below, or tap the button inside the email.
        </p>
      </div>
      <div className="flex justify-center">
        <InputOTP
          maxLength={CODE_LENGTH}
          value={code}
          onChange={setCode}
          aria-label="Verification code"
          autoFocus
        >
          <InputOTPGroup>
            {Array.from({ length: CODE_LENGTH }, (_, index) => (
              <InputOTPSlot key={index} index={index} className="size-11 text-lg font-bold" />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </div>
      <Button
        type="submit"
        variant="hero"
        size="xl"
        className="w-full"
        disabled={busy || code.length !== CODE_LENGTH}
      >
        {busy ? "Checking…" : "Verify"}
      </Button>
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" variant="ghost" disabled={busy} onClick={() => void sendCode(sentTo)}>
          Resend email
        </Button>
        <Button type="button" variant="ghost" onClick={() => setSentTo(null)}>
          Use a different email
        </Button>
      </div>
    </form>
  );
}
