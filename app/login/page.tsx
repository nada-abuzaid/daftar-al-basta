import { BookOpen } from 'lucide-react';
import { LoginForm } from '@/components/auth/LoginForm';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { messages } from '@/lib/messages/ar';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
            <Icon icon={BookOpen} size={26} />
          </div>
          <h1 className="text-2xl font-bold text-blue-700">
            {messages.appName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {messages.login.subtitle}
          </p>
        </div>
        <Card>
          <h2 className="mb-3 text-base font-semibold text-slate-900">
            {messages.login.title}
          </h2>
          <LoginForm />
          <a
            href="/customer-login"
            className="mt-3 block text-center text-sm font-semibold text-blue-600 hover:underline"
          >
            دخول الزبائن
          </a>
        </Card>
      </div>
    </div>
  );
}