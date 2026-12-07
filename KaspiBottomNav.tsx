import { Grid2x2, Home, MessageSquare, QrCode, User } from 'lucide-react';
import { Language, NavTab } from '../types';
import { KASPI_TEXT, tr } from '../data/kaspiData';

interface KaspiBottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: Language;
  messagesCount: number;
}

export function KaspiBottomNav({
  activeTab,
  onSelectTab,
  language,
  messagesCount,
}: KaspiBottomNavProps) {
  const tabs: { id: NavTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: tr(KASPI_TEXT.nav.home, language), icon: Home },
    { id: 'qr', label: tr(KASPI_TEXT.nav.qr, language), icon: QrCode },
    {
      id: 'messages',
      label: tr(KASPI_TEXT.nav.messages, language),
      icon: MessageSquare,
      badge: messagesCount > 0 ? messagesCount : undefined,
    },
    { id: 'services', label: tr(KASPI_TEXT.nav.services, language), icon: Grid2x2 },
    { id: 'profile', label: tr(KASPI_TEXT.nav.profile, language), icon: User },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:bottom-4 md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-[#E5E7EB] dark:border-slate-800 md:border md:rounded-2xl md:shadow-[0_12px_36px_rgba(0,0,0,0.12)] pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-15">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[48px] px-1 transition-colors ${
                isActive
                  ? 'text-[#2563EB]'
                  : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.3 : 1.8} />
                {tab.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] font-semibold mt-1 whitespace-nowrap truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
