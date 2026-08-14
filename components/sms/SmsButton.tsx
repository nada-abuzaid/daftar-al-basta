'use client';

import { MessageSquareText } from 'lucide-react';

import { getSmsUrl } from '@/lib/utils/phone';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';

type SmsButtonProps = {
  phone: string | null;
  message: string;
};

export function SmsButton({
  phone,
  message,
}: SmsButtonProps) {
  const url = getSmsUrl(phone, message);

  if (!url) {
    return (
      <Button
        variant="secondary"
        fullWidth
        disabled
      >
        لا يوجد رقم هاتف صالح
      </Button>
    );
  }

  return (
    <a
      href={url}
      className="block"
    >
      <Button
        variant="secondary"
        fullWidth
        type="button"
      >
        <span className="flex items-center justify-center gap-2">
          <Icon
            icon={MessageSquareText}
            size={18}
          />

          إرسال عبر SMS
        </span>
      </Button>
    </a>
  );
}