import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/types/database";

type Supabase = SupabaseClient<Database>;

export async function logActivity(
  supabase: Supabase,
  params: {
    ownerId: string;
    customerId?: string | null;
    actionType:
      | "customer_created"
      | "customer_updated"
      | "customer_archived"
      | "purchase_created"
      | "payment_created";
    description: string;
  },
) {
  await supabase.from("activity_logs").insert({
    owner_id: params.ownerId,
    customer_id: params.customerId ?? null,
    action_type: params.actionType,
    description: params.description,
  });
}

export async function getActiveCustomerForOwner(
  supabase: Supabase,
  customerId: string,
  ownerId: string,
  options?: { requireActive?: boolean },
) {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", customerId)
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  if (options?.requireActive !== false && !data.is_active) {
    return null;
  }

  return data;
}
