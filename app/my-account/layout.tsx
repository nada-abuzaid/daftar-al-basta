import { CustomerShell } from "@/components/layout/CustomerShell";

export default function MyAccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CustomerShell>{children}</CustomerShell>;
}