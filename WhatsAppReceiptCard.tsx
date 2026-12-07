import { useState } from 'react';
import { Check, CheckCircle2, Copy } from 'lucide-react';
import { Language, OrderBooking } from '../types';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { formatMoney } from '../utils/currency';

interface WhatsAppReceiptCardProps {
  order: OrderBooking;
  language: Language;
  onReset: () => void;
  onDone: () => void;
}

export function WhatsAppReceiptCard({
  order,
  language,
  onReset,
  onDone,
}: WhatsAppReceiptCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.whatsappMessage || `${order.referenceCode}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
          {tr(KASPI_TEXT.common.sentTitle, language)}
        </h2>
        <p className="text-sm text-[#6B7280] dark:text-slate-400">{tr(order.subServiceTitle, language)}</p>
      </div>

      <div className="border-y border-[#E5E7EB] dark:border-slate-800 py-3.5 space-y-2 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#6B7280] dark:text-slate-400">Ref</span>
          <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-100">{order.referenceCode}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#6B7280] dark:text-slate-400">{tr(KASPI_TEXT.common.yourName, language)}</span>
          <span className="font-semibold text-[#1A1A1A] dark:text-slate-100">{order.customerName}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#6B7280] dark:text-slate-400">{tr(KASPI_TEXT.common.yourPhone, language)}</span>
          <span className="font-mono text-[#1A1A1A] dark:text-slate-100">{order.customerPhone}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#6B7280] dark:text-slate-400">{tr(KASPI_TEXT.common.amount, language)}</span>
          <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
            {formatMoney(order.amount, order.currency, true)}
          </span>
        </div>
      </div>

      {order.whatsappMessage && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#6B7280] dark:text-slate-400">
            PAYGO.WORLD · {order.createdAt}
          </p>
          <pre className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-xs font-mono text-[#1A1A1A] dark:text-slate-100 whitespace-pre-wrap break-words leading-relaxed">
            {order.whatsappMessage}
          </pre>
        </div>
      )}

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>
            {copied
              ? language === 'ru'
                ? 'Квитанция скопирована'
                : language === 'kk'
                  ? 'Түбіртек көшірілді'
                  : 'Receipt Copied'
              : language === 'ru'
                ? 'Скопировать чек'
                : language === 'kk'
                  ? 'Түбіртекті көшіру'
                  : 'Copy Receipt'}
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onReset}
            className="min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm"
          >
            {tr(KASPI_TEXT.common.newRequest, language)}
          </button>
          <button
            type="button"
            onClick={onDone}
            className="min-h-[44px] rounded-xl bg-[#1A1A1A] dark:bg-slate-800 hover:bg-black text-white font-semibold text-sm"
          >
            {tr(KASPI_TEXT.nav.home, language)}
          </button>
        </div>
      </div>
    </div>
  );
}
