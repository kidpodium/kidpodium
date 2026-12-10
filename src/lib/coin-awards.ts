import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { CoinAward } from "@/lib/coins";

/** Every coin bonus the signed-in child has earned. */
export const coinAwardsOptions = (userId: string) =>
  queryOptions({
    queryKey: ["coins", userId],
    queryFn: async (): Promise<CoinAward[]> => {
      const { data, error } = await supabase
        .from("coin_awards")
        .select("reason, topic_slug, amount")
        .eq("user_id", userId);
      if (error) throw error;
      return data;
    },
  });
