'use client';
import { CartProvider } from '@/lib/cart';
import { I18nProvider } from '@/lib/i18n';

export default function Providers({ children }) {
  return (
    <I18nProvider>
      <CartProvider>{children}</CartProvider>
    </I18nProvider>
  );
}
