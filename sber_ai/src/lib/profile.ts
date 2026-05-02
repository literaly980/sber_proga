import type { SupabaseClient } from "@supabase/supabase-js";

export type ProfileRow = {
  id: string;
  user_id: string;
  theme_id: string | null;
  created_at: string;
  updated_at: string;
};

export async function getOrCreateProfile(supabase: SupabaseClient, userId: string) {
  const { data: existing, error: selectError } = await supabase
    .from("profiles")
    .select("id,user_id,theme_id,created_at,updated_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (selectError) throw selectError;
  if (existing) return existing as ProfileRow;

  const { data: inserted, error: insertError } = await supabase
    .from("profiles")
    .insert({ user_id: userId, theme_id: null })
    .select("id,user_id,theme_id,created_at,updated_at")
    .single();

  if (insertError) throw insertError;
  return inserted as ProfileRow;
}

