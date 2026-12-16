import { queryOptions, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";
import { parentAccountOptions } from "@/lib/parent-accounts";

export const authUserOptions = queryOptions({
  queryKey: ["auth-user"],
  queryFn: async () => {
    const { data } = await supabase.auth.getSession();
    return data.session?.user ?? null;
  },
  staleTime: Infinity,
});

export const profileOptions = (userId: string) =>
  queryOptions({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

/** Signed-in user and their profile, for showing the right buttons. Not a route guard. */
export function useAuth() {
  // The session lives in the browser, so the first render matches the server (no user yet).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const userQuery = useQuery({ ...authUserOptions, enabled: mounted });
  const user = mounted ? (userQuery.data ?? null) : null;
  const profileQuery = useQuery({ ...profileOptions(user?.id ?? ""), enabled: !!user });
  const parentQuery = useQuery({ ...parentAccountOptions(user?.id ?? ""), enabled: !!user });

  return {
    user,
    profile: profileQuery.data ?? null,
    parent: parentQuery.data ?? null,
    parentLoading: !!user && parentQuery.isPending,
    isLoading: !mounted || userQuery.isPending,
    profileLoading: !!user && profileQuery.isPending,
    hasPassword: !!user && user.user_metadata["password_set"] === true,
  };
}
