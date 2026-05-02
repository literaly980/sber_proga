import type { SupabaseClient } from "@supabase/supabase-js";

export type ThemeRow = {
  id: string;
  name: string;
  preview_token: string;
  tokens: Record<string, unknown>;
  is_active: boolean;
};

export async function listThemes(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("themes")
    .select("id,name,preview_token,tokens,is_active")
    .eq("is_active", true)
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as ThemeRow[];
}

export async function getThemeById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("themes")
    .select("id,name,preview_token,tokens,is_active")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as ThemeRow;
}

