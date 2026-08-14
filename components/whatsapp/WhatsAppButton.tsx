'use client';

import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/utils/phone';
import { messages } from '@/lib/messages/ar';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';

type WhatsAppButtonProps = {
  phone: string | null;
  message: string;
};

export function WhatsAppButton({ phone, message }: WhatsAppButtonProps) {
  const url = getWhatsAppUrl(phone, message);

  if (!url) {
    return (
      <Button variant="secondary" fullWidth disabled>
        {messages.whatsapp.noPhone}
      </Button>
    );
  }

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="block">
      <Button
        variant="secondary"
        fullWidth
        type="button"
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-3 text-sm font-bold text-blue-600 transition hover:bg-blue-50"
      >
        <span className="flex items-center justify-center gap-2">
          <Icon icon={MessageCircle} size={18} />
          {messages.whatsapp.label}
        </span>
      </Button>
    </a>
  );
}
