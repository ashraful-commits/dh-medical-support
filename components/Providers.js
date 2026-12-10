'use client';
import { CartProvider } from '@/lib/cart';
import { I18nProvider } from '@/lib/i18n';
import SiteHelpChatbot from '@/components/SiteHelpChatbot';

export default function Providers({ children }) {
  return (
    <I18nProvider>
      <CartProvider>
        {children}
        <SiteHelpChatbot />
      </CartProvider>
    </I18nProvider>
  );
}
