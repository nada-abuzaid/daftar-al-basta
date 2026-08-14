'use client';

import { MessageSquareText } from 'lucide-react';

import { getSmsUrl } from '@/lib/utils/phone';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';

type SmsButtonProps = {
  phone: string | null;
  message: string;
};

export function SmsButton({ phone, message }: SmsButtonProps) {
  const url = getSmsUrl(phone, message);

  if (!url) {
    return (
      <Button variant="secondary" fullWidth disabled>
        لا يوجد رقم هاتف صالح
      </Button>
    );
  }

  return (
    <a href={url} className="block">
      <Button
        variant="secondary"
        fullWidth
        type="button"
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-3 text-sm font-bold text-blue-600 transition hover:bg-blue-50"
      >
        <span className="flex items-center justify-center gap-2">
          <Icon icon={MessageSquareText} size={18} /> إرسال SMS
        </span>
      </Button>
    </a>
  );
}
