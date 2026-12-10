import StoreShell from '@/components/StoreShell';
import Checkout from '@/components/Checkout';

export const metadata = { title: 'Checkout', robots: { index: false, follow: false } };

export default function CheckoutPage() {
  return (
    <StoreShell eyebrow="Secure Checkout" title="Complete Your Order" subtitle="Confirm your delivery details and place your order with confidence.">
      <Checkout />
    </StoreShell>
  );
}
