import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://mwriqceiyzdhcjylzaer.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_IGFJ5WWeOj7RF-CVpbYFyA_XK8iAW76";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
