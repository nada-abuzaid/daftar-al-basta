import { LogOut } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import { messages } from "@/lib/messages/ar";
import { Icon } from "@/components/ui/Icon";

type AppHeaderProps = {
  shopName?: string | null;
};

export function AppHeader({ shopName }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-blue-100 bg-blue-600 text-white shadow-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5">
        <div>
          <p className="text-lg font-bold">{messages.appName}</p>
          {shopName ? <p className="text-xs text-blue-100">{shopName}</p> : null}
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-medium hover:bg-blue-800"
          >
            <Icon icon={LogOut} size={16} />
            {messages.nav.logout}
          </button>
        </form>
      </div>
    </header>
  );
}
