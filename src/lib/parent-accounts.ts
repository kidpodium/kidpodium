import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export const parentAccountOptions = (userId: string) => queryOptions({
  queryKey: ["parent-account", userId],
  queryFn: async () => {
    const { data, error } = await supabase.from("parent_accounts").select("id, full_name, created_at").eq("id", userId).maybeSingle();
    if (error) throw error;
    return data;
  },
});