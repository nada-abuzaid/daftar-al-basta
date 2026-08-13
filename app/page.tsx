import { redirect } from "next/navigation";

import { getUserId } from "@/lib/auth";

export default async function HomePage() {
  const userId = await getUserId();
  redirect(userId ? "/dashboard" : "/login");
}
