import { useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { passwordSchema } from "@/lib/profile";

/** Sets a password for the signed-in user: after email verification or a reset link. */
export function SetPassword({
  heading = "Email verified! Now set a password",
  onDone,
}: {
  heading?: string;
  onDone?: () => void;
}) {
  const queryClient = useQueryClient();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = passwordSchema.safeParse(password);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please choose a stronger password");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match");
      return;
    }
    setError(null);
    setBusy(true);
    const { data: sessionData } = await supabase.auth.getUser();
    if (sessionData.user?.user_metadata["parent_registration"] === true) {
      const fullName = sessionData.user.user_metadata["parent_name"];
      if (typeof fullName !== "string") {
        setError("Your parent name is missing. Please restart registration.");
        setBusy(false);
        return;
      }
      const { error: parentError } = await supabase.rpc("register_parent", { _full_name: fullName });
      if (parentError) {
        setError("We couldn't finish your parent account. Please try again.");
        setBusy(false);
        return;
      }
    }
    const { data, error: updateError } = await supabase.auth.updateUser({
      password,
      data: { password_set: true },
    });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    queryClient.setQueryData(["auth-user"], data.user);
    await queryClient.invalidateQueries({ queryKey: ["parent-account"] });
    toast.success("Password saved!");
    onDone?.();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{heading}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          You'll use it with your email to sign in next time. Use at least 8 characters.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="new-password" className="font-bold">
          Password
        </Label>
        <Input
          id="new-password"
          type="password"
          className="h-11"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm-password" className="font-bold">
          Type it again
        </Label>
        <Input
          id="confirm-password"
          type="password"
          className="h-11"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>
        {busy ? "Saving…" : "Save password and continue"}
      </Button>
    </form>
  );
}
