export const DEFAULT_WHATSAPP_NUMBER = '';

export function sanitizeWhatsAppNumber(phone: string): string {
  return phone.replace(/\D/g, '');
}

export interface WhatsAppOrderParams {
  whatsappNumber?: string;
  referenceCode: string;
  categoryNumber: number;
  categoryTitle: string;
  subServiceTitle: string;
  provider: string;
  customerName: string;
  customerPhone: string;
  quantity: number;
  totalFormatted: string;
  paymentMethodLabel: string;
  details: { label: string; value: string }[];
}

export function buildWhatsAppOrderPayload(params: WhatsAppOrderParams): {
  url: string;
  message: string;
} {
  const lines = [
    'PAYGO.WORLD — КВИТАНЦИЯ / ЗАЯВКА',
    `Ref: ${params.referenceCode}`,
    `Категория: ${String(params.categoryNumber).padStart(2, '0')}. ${params.categoryTitle}`,
    `Услуга: ${params.subServiceTitle}`,
    `Сервис: ${params.provider}`,
    `Клиент: ${params.customerName}`,
    `Телефон: ${params.customerPhone}`,
    `Количество: ${params.quantity}`,
    `Итого: ${params.totalFormatted} (${params.paymentMethodLabel})`,
  ];

  const nonEmptyDetails = params.details.filter((d) => d.value && d.value.trim().length > 0);
  if (nonEmptyDetails.length > 0) {
    lines.push('--- Детали ---');
    nonEmptyDetails.forEach((d) => {
      lines.push(`${d.label}: ${d.value.trim()}`);
    });
  }

  const message = lines.join('\n');
  return { url: '', message };
}

export function openWhatsAppLink(_url: string): void {
  // All payments and requests are processed directly inside PAYGO.WORLD without external WhatsApp redirects.
}
