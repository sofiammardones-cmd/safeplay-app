import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://bxmanmrdhddmatjtqrfy.supabase.co";

const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable__x8viN21heMQk9rx4ALmBQ_ppy1TeNy";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
