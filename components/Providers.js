'use client';
import { CartProvider } from '@/lib/cart';
import { I18nProvider } from '@/lib/i18n';
import { AuthProvider } from '@/lib/auth-client';
import SiteHelpChatbot from '@/components/SiteHelpChatbot';

export default function Providers({ children }) {
  return (
    <I18nProvider>
      <AuthProvider>
        <CartProvider>
          {children}
          <SiteHelpChatbot />
        </CartProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
