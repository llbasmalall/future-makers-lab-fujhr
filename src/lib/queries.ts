import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const statsQuery = queryOptions({
  queryKey: ["public-stats"],
  queryFn: async () => {
    const { data, error } = await supabase.rpc("get_public_stats");
    if (error) throw error;
    const r = data?.[0];
    return {
      visitors: Number(r?.visitors ?? 0),
      workshops: Number(r?.workshops ?? 0),
      projects: Number(r?.projects ?? 0),
      ideas: Number(r?.ideas ?? 0),
      ratings: Number(r?.ratings ?? 0),
      avgStars: Number(r?.avg_stars ?? 0),
    };
  },
});

export const workshopsQuery = queryOptions({
  queryKey: ["workshops"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("workshops")
      .select("*")
      .order("day_of_week")
      .order("start_time")
      .order("id");
    if (error) throw error;
    return data;
  },
});

export const projectsQuery = queryOptions({
  queryKey: ["projects"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id");
    if (error) throw error;
    return data;
  },
});
