"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, ShoppingBag, Plus, CreditCard, LogOut } from "lucide-react";
import { customerLogoutAction } from "@/lib/actions/customer-login";
import { Icon } from "@/components/ui/Icon";

type CustomerShellProps = {
  children: React.ReactNode;
  customerName?: string;
};

export function CustomerShell({ children, customerName }: CustomerShellProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/my-account") return pathname === "/my-account";
    return pathname.startsWith(href.split("?")[0]);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-blue-100 bg-blue-600 text-white shadow-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-2.5">
          <div>
            <p className="text-sm text-blue-100">مرحبًا</p>
            <h1 className="text-lg font-bold">
              {customerName ?? "حساب الزبون"}
            </h1>
          </div>
          <form action={customerLogoutAction}>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-medium hover:bg-blue-800"
            >
              <Icon icon={LogOut} size={16} />
              خروج
            </button>
          </form>
        </div>
      </header>

      <main className="pb-20">{children}</main>

      {/* Bottom navigation for customer */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-3xl grid-cols-4">
          <Link
            href="/my-account"
            className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
              isActive("/my-account")
                ? "text-blue-600"
                : "text-slate-400 hover:text-slate-700"
            }`}
          >
            <Icon icon={User} size={22} />
            حسابي
          </Link>

          <Link
            href="/my-account"
            className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
              pathname === "/my-account"
                ? "text-blue-600"
                : "text-slate-400 hover:text-slate-700"
            }`}
          >
            <Icon icon={ShoppingBag} size={22} />
            المشتريات
          </Link>

          <div className="flex items-center justify-center">
            <Link
              href="/my-account/payment-request"
              aria-label="إرسال"
              className="flex h-11 w-11 -translate-y-3.5 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg ring-4 ring-slate-100 transition hover:bg-blue-700 active:scale-95"
            >
              <Icon icon={Plus} size={24} />
            </Link>
          </div>

          <Link
            href="/my-account"
            className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
              pathname === "/my-account"
                ? "text-blue-600"
                : "text-slate-400 hover:text-slate-700"
            }`}
          >
            <Icon icon={CreditCard} size={22} />
            الدفعات
          </Link>
        </div>
      </nav>
    </div>
  );
}