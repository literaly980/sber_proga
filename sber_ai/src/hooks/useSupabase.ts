import { useMemo } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function useSupabase() {
  const client = useMemo(() => createSupabaseBrowserClient(), []);
  return client;
}
