import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { CoinAward } from "@/lib/coins";

export type CoinAwardRow = CoinAward & { id: string; created_at: string };

/** Every coin bonus the signed-in child has earned, oldest first. */
export const coinAwardsOptions = (userId: string) =>
  queryOptions({
    queryKey: ["coins", userId],
    queryFn: async (): Promise<CoinAwardRow[]> => {
      const { data, error } = await supabase
        .from("coin_awards")
        .select("id, reason, topic_slug, amount, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });
