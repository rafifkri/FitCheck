import { ReactNode } from 'react';
import { AppScreen } from '../types/wardrobe';
import { HangerIcon } from './HangerLogo';

interface AppShellProps {
  activeScreen: Exclude<AppScreen, 'splash'>;
  onNavigate: (screen: AppScreen, options?: { openCpw?: boolean }) => void;
  onOpenAddModal: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: Exclude<AppScreen, 'splash'>; label: string; icon: string }[] = [
  { id: 'lemari', label: 'Lemari', icon: 'checkroom' },
  { id: 'ootd', label: 'OOTD', icon: 'style' },
  { id: 'statistik', label: 'Statistik', icon: 'bar_chart' },
];

export function AppShell({
  activeScreen,
  onNavigate,
  onOpenAddModal,
  searchQuery,
  onSearchChange,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Fixed Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 min-h-screen bg-surface-container-low border-r border-outline z-30 px-5 py-6 justify-between">
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand Logo & Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('splash')}
            className="flex items-center gap-gutter-sm px-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary rounded-md cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-primary-container border border-primary/30 flex items-center justify-center text-primary shrink-0">
              <HangerIcon className="w-6 h-6" strokeWidth={2} />
            </div>
            <span className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface tracking-[-0.15px] whitespace-nowrap shrink-0">
              FitCheck
            </span>
          </button>

          {/* Navigation Items */}
          <nav aria-label="Navigasi utama" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onNavigate(item.id)}
                  className={
                    isActive
                      ? 'flex items-center gap-gutter-md px-3.5 py-2.5 rounded-lg bg-primary-container border border-primary/30 text-primary font-body text-[14px] leading-[20px] font-semibold transition-colors duration-150 ease-out text-left cursor-pointer'
                      : 'flex items-center gap-gutter-md px-3.5 py-2.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface transition-colors duration-150 ease-out font-body text-[14px] leading-[20px] font-semibold text-left cursor-pointer'
                  }
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="whitespace-nowrap shrink-0">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Subtle Secondary Link */}
        <div className="pt-4 border-t border-outline">
          <button
            type="button"
            onClick={() => onNavigate('splash', { openCpw: true })}
            className="w-full flex items-center justify-between px-3 py-2 rounded-md text-secondary hover:bg-surface transition-colors duration-150 ease-out font-body text-[12px] leading-[18px] cursor-pointer"
          >
            <span className="whitespace-nowrap shrink-0">Cara hitung CPW</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Wrapper */}
      <div className="flex-1 flex flex-col min-h-screen lg:pl-64 pb-16 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-outline px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            {/* Mobile Brand Mark */}
            <button
              type="button"
              onClick={() => onNavigate('splash')}
              className="flex items-center gap-gutter-sm lg:hidden cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-primary-container border border-primary/30 flex items-center justify-center text-primary">
                <HangerIcon className="w-5 h-5" strokeWidth={2} />
              </div>
              <span className="font-headline text-[16px] leading-[22px] font-semibold text-on-surface whitespace-nowrap shrink-0">
                FitCheck
              </span>
            </button>

            {/* Search Field */}
            <form
              role="search"
              className="relative flex items-center flex-1 max-w-md min-w-[200px]"
              onSubmit={(e) => {
                e.preventDefault();
                if (activeScreen !== 'lemari') {
                  onNavigate('lemari');
                }
              }}
            >
              <span
                className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (activeScreen !== 'lemari' && e.target.value.trim().length > 0) {
                    onNavigate('lemari');
                  }
                }}
                aria-label="Cari item lemari"
                placeholder="Cari pakaian, merek, atau kategori..."
                className="w-full pl-11 pr-4 py-2.5 rounded-lg bg-surface border border-outline text-on-surface placeholder:text-on-surface-variant font-body text-[14px] leading-[20px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150 ease-out"
              />
            </form>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-lg bg-primary text-on-primary font-body text-[14px] leading-[20px] font-semibold hover:opacity-90 active:scale-[0.99] transition-all duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary whitespace-nowrap shrink-0 cursor-pointer"
            >
              + Tambah Item
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-6 lg:px-8 py-8 flex flex-col gap-gutter-xl">
          {children}
        </main>
      </div>

      {/* Compact Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container-low border-t border-outline px-4 py-2 flex items-center justify-around"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
              className={
                isActive
                  ? 'flex items-center gap-2 px-3 py-2 rounded-lg bg-primary-container text-primary font-body text-[12px] font-semibold whitespace-nowrap shrink-0'
                  : 'flex items-center gap-2 px-3 py-2 rounded-lg text-on-surface-variant font-body text-[12px] font-semibold whitespace-nowrap shrink-0'
              }
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
