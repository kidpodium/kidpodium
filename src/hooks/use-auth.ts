import { queryOptions, useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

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
  const userQuery = useQuery(authUserOptions);
  const user = userQuery.data ?? null;
  const profileQuery = useQuery({ ...profileOptions(user?.id ?? ""), enabled: !!user });

  return {
    user,
    profile: profileQuery.data ?? null,
    isLoading: userQuery.isPending,
    profileLoading: !!user && profileQuery.isPending,
    hasPassword: !!user && user.user_metadata["password_set"] === true,
  };
}
