import { supabase } from "@/integrations/supabase/client";

export type Profile = { id: string; full_name: string; email: string | null; account_type: "customer" | "plumber"; is_admin: boolean };

export async function getCurrentProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null };
  const { data: profile } = await supabase.from("profiles").select("id, full_name, email, account_type, is_admin").eq("id", user.id).maybeSingle();
  return { user, profile: profile as Profile | null };
}

export async function registerProfile(userId: string, fullName: string, accountType: "customer" | "plumber") {
  const { error } = await supabase.from("profiles").upsert({ id: userId, full_name: fullName, account_type: accountType });
  if (error) throw error;
}
