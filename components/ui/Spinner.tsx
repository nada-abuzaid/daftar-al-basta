import { messages } from "@/lib/messages/ar";

export function Spinner() {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
      <span className="sr-only">{messages.common.loading}</span>
    </div>
  );
}