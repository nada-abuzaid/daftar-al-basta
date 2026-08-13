import { User } from "lucide-react";
import { CustomerLoginForm } from "@/components/auth/CustomerLoginForm";
import { Icon } from "@/components/ui/Icon";

export default function CustomerLoginPage() {
  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-slate-50 p-4"
    >
      <section className="w-full max-w-md rounded-3xl bg-white p-7 shadow-sm">
        <div className="mb-5 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
            <Icon icon={User} size={26} />
          </div>
          <h1 className="mb-1 text-2xl font-bold text-slate-900">
            حساب الزبون
          </h1>

          <p className="text-sm text-slate-500">
            أدخل رقم الجوال وكلمة المرور
          </p>
        </div>

        <CustomerLoginForm />
      </section>
    </main>
  );
}