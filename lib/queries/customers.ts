import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  Customer,
  CustomerBalance,
  Database,
  Payment,
  Purchase,
} from "@/lib/types/database";

type Supabase = SupabaseClient<Database>;

export async function getCustomers(
  supabase: Supabase,
  ownerId: string,
  options: {
    isActive: boolean;
    query?: string;
  },
) {
  let request = supabase
    .from("customers")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("is_active", options.isActive)
    .order("name", { ascending: true });

  const search = options.query?.trim();
  if (search) {
    request = request.or(`name.ilike.%${search}%,phone.ilike.%${search}%`);
  }

  const { data, error } = await request;

  if (error) {
    throw new Error(error.message);
  }

  return data as Customer[];
}

export async function getCustomerBalancesForIds(
  supabase: Supabase,
  ownerId: string,
  customerIds: string[],
) {
  if (customerIds.length === 0) {
    return [] as CustomerBalance[];
  }

  const { data, error } = await supabase
    .from("customer_balances")
    .select("*")
    .eq("owner_id", ownerId)
    .in("id", customerIds);

  if (error) {
    throw new Error(error.message);
  }

  return data as CustomerBalance[];
}

export async function getCustomerById(
  supabase: Supabase,
  ownerId: string,
  customerId: string,
) {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", customerId)
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as Customer | null;
}

export async function getCustomerBalance(
  supabase: Supabase,
  ownerId: string,
  customerId: string,
) {
  const { data, error } = await supabase
    .from("customer_balances")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("id", customerId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as CustomerBalance | null;
}

export async function getCustomerPurchases(
  supabase: Supabase,
  ownerId: string,
  customerId: string,
) {
  const { data, error } = await supabase
    .from("purchases")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("customer_id", customerId)
    .order("purchase_date", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Purchase[];
}

export async function getCustomerPayments(
  supabase: Supabase,
  ownerId: string,
  customerId: string,
) {
  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("customer_id", customerId)
    .order("payment_date", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Payment[];
}
