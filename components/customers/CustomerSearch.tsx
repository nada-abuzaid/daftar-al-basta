'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { messages } from '@/lib/messages/ar';
import { Input } from '@/components/ui/Input';

export function CustomerSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const value = query.trim();

      if (value) {
        params.set('q', value);
      } else {
        params.delete('q');
      }

      const currentQuery = searchParams.get('q') ?? '';
      if (value === currentQuery) {
        return;
      }

      const queryString = params.toString();

      router.replace(queryString ? `/customers?${queryString}` : '/customers', {
        scroll: false,
      });
    }, 300);

    return () => clearTimeout(timeout);
  }, [query, router, searchParams]);

  return (
    <Input
      name="q"
      label="بحث"
      value={query}
      placeholder={messages.customers.searchPlaceholder}
      onChange={(event) => {
        setQuery(event.target.value);
      }}
      autoComplete="off"
    />
  );
}
