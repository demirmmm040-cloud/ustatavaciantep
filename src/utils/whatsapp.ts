import { ADVANTAGE_ORDER_LINE, BUSINESS, formatTL } from '../data/restaurant';

export interface OrderLineItem {
  name: string;
  quantity: number;
  price: number;
}

export function buildWhatsAppOrderUrl(params: {
  items: OrderLineItem[];
  note?: string;
  headerTitle?: string;
}): string {
  const { items, note, headerTitle = 'Merhaba Usta Tavacı, sipariş vermek istiyorum:' } = params;

  const lines: string[] = [headerTitle, ''];

  if (items.length === 0) {
    lines.push('Menü ve sipariş hakkında bilgi almak istiyorum.');
  } else {
    let total = 0;
    items.forEach((item) => {
      const lineTotal = item.price * item.quantity;
      total += lineTotal;
      lines.push(`• ${item.name} x${item.quantity} — ${formatTL(lineTotal)}`);
    });

    lines.push('');
    lines.push(`Tahmini Toplam: ${formatTL(total)}`);
  }

  if (note && note.trim().length > 0) {
    lines.push('');
    lines.push(`Sipariş Notu: ${note.trim()}`);
  }

  lines.push('');
  lines.push('Not: Fiyatlar güncellenebilir örnek tutarlar üzerinden hesaplanmıştır.');

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${BUSINESS.whatsappNumber}?text=${text}`;
}

export function buildQuickWhatsAppUrl(message?: string): string {
  const text = encodeURIComponent(
    message ?? 'Merhaba Usta Tavacı, sipariş ve güncel menü hakkında bilgi almak istiyorum.'
  );
  return `https://wa.me/${BUSINESS.whatsappNumber}?text=${text}`;
}

export function buildAdvantageLineWhatsAppUrl(dishName?: string): string {
  const msg = dishName
    ? `Merhaba Usta Tavacı, avantajlı sipariş hattınız üzerinden "${dishName}" siparişi vermek istiyorum.`
    : 'Merhaba Usta Tavacı, avantajlı sipariş hattınız üzerinden sipariş vermek istiyorum.';
  return `https://wa.me/${ADVANTAGE_ORDER_LINE.rawNumber}?text=${encodeURIComponent(msg)}`;
}
