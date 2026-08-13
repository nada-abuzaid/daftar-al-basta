import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function getUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return null;
  }

  return data.claims.sub;
}

export async function requireUser() {
  const userId = await getUserId();

  if (!userId) {
    redirect("/login");
  }

  const supabase = await createClient();
  return { userId, supabase };
}
