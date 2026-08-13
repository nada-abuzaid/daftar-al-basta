import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Payment, Purchase } from "@/lib/types/database";

type Supabase = SupabaseClient<Database>;

export async function getActiveCustomerIds(supabase: Supabase, ownerId: string) {
  const { data, error } = await supabase
    .from("customers")
    .select("id")
    .eq("owner_id", ownerId)
    .eq("is_active", true);

  if (error) {
    throw new Error(error.message);
  }

  return data.map((customer) => customer.id);
}

export async function getDashboardStats(supabase: Supabase, ownerId: string) {
  const activeCustomerIds = await getActiveCustomerIds(supabase, ownerId);

  if (activeCustomerIds.length === 0) {
    const [recentPurchases, recentPayments] = await Promise.all([
      getRecentPurchases(supabase, ownerId, 5),
      getRecentPayments(supabase, ownerId, 5),
    ]);

    return {
      totalOutstandingDebt: 0,
      totalCustomers: 0,
      customersWithBalance: 0,
      recentPurchases,
      recentPayments,
    };
  }

  const { data: balances, error: balancesError } = await supabase
    .from("customer_balances")
    .select("id, remaining_balance")
    .eq("owner_id", ownerId)
    .in("id", activeCustomerIds);

  if (balancesError) {
    throw new Error(balancesError.message);
  }

  const totalOutstandingDebt = balances.reduce(
    (sum, row) => sum + Number(row.remaining_balance ?? 0),
    0,
  );

  const customersWithBalance = balances.filter(
    (row) => Number(row.remaining_balance ?? 0) > 0,
  ).length;

  const [recentPurchases, recentPayments] = await Promise.all([
    getRecentPurchases(supabase, ownerId, 5),
    getRecentPayments(supabase, ownerId, 5),
  ]);

  return {
    totalOutstandingDebt,
    totalCustomers: activeCustomerIds.length,
    customersWithBalance,
    recentPurchases,
    recentPayments,
  };
}

async function getRecentPurchases(
  supabase: Supabase,
  ownerId: string,
  limit: number,
): Promise<Array<Purchase & { customer_name: string }>> {
  const activeCustomerIds = await getActiveCustomerIds(supabase, ownerId);

  if (activeCustomerIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("purchases")
    .select("*, customers(name)")
    .eq("owner_id", ownerId)
    .in("customer_id", activeCustomerIds)
    .order("purchase_date", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => ({
    ...(row as Purchase),
    customer_name:
      (row as Purchase & { customers: { name: string } | null }).customers?.name ??
      "—",
  }));
}

async function getRecentPayments(
  supabase: Supabase,
  ownerId: string,
  limit: number,
): Promise<Array<Payment & { customer_name: string }>> {
  const activeCustomerIds = await getActiveCustomerIds(supabase, ownerId);

  if (activeCustomerIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("payments")
    .select("*, customers(name)")
    .eq("owner_id", ownerId)
    .in("customer_id", activeCustomerIds)
    .order("payment_date", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => ({
    ...(row as Payment),
    customer_name:
      (row as Payment & { customers: { name: string } | null }).customers?.name ??
      "—",
  }));
}

export async function getProfile(supabase: Supabase, userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
