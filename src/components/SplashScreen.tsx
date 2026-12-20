import { useState } from 'react';
import { AppScreen } from '../types/wardrobe';
import { HangerIcon } from './HangerLogo';

interface SplashScreenProps {
  onNavigate: (screen: AppScreen) => void;
  initialShowCpw?: boolean;
}

export function SplashScreen({ onNavigate, initialShowCpw = false }: SplashScreenProps) {
  const [cpwOpen, setCpwOpen] = useState(initialShowCpw);

  return (
    <main className="relative min-h-screen w-full bg-background text-on-background flex flex-col items-center justify-between px-6 py-12 overflow-hidden">
      {/* Subtle Low-Opacity Pattern of Oversized Outline Hanger & Clothing Icons */}
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden">
        <svg
          className="absolute -top-12 -left-10 w-64 h-64 text-secondary opacity-[0.03] -rotate-12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <path d="M12 6a2 2 0 1 0-2-2c0 1.02.9 1.6 2 2v2" />
          <path d="M12 8L3.5 14.5A1.5 1.5 0 0 0 4.4 17h15.2a1.5 1.5 0 0 0 .9-2.5L12 8z" />
        </svg>
        <svg
          className="absolute -bottom-10 -right-8 w-64 h-64 text-primary opacity-[0.03] rotate-12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
        </svg>
      </div>

      {/* Top Spacer for True Vertical Centering */}
      <div className="h-6" aria-hidden="true" />

      {/* Center Composition */}
      <section className="relative z-10 flex flex-col items-center text-center max-w-xl mx-auto gap-gutter-lg">
        {/* Gold Circular Logo Mark with Soft Glow */}
        <div className="w-20 h-20 rounded-full bg-primary-container border border-primary/40 flex items-center justify-center text-primary shadow-[0_0_24px_rgba(244,185,66,0.12)]">
          <HangerIcon className="w-9 h-9" strokeWidth={1.8} />
        </div>

        {/* Bold Wordmark & Tagline */}
        <div className="flex flex-col items-center gap-gutter-sm">
          <h1 className="font-display text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-bold text-on-surface tracking-[-0.75px] text-balance">
            FitCheck
          </h1>
          <p className="font-body text-[15px] leading-[22px] text-on-surface-variant text-pretty">
            Track your fits, check your value.
          </p>
        </div>

        {/* Primary & Secondary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-2">
          <button
            type="button"
            onClick={() => onNavigate('lemari')}
            className="inline-flex items-center justify-center gap-gutter-sm px-7 py-3.5 rounded-lg bg-primary text-on-primary font-body text-[14px] leading-[20px] font-semibold hover:opacity-90 active:scale-[0.99] transition-all duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka Lemari Digital
          </button>

          <button
            type="button"
            aria-expanded={cpwOpen}
            aria-controls="cpw-info-panel"
            onClick={() => setCpwOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-gutter-sm px-7 py-3.5 rounded-lg bg-transparent border border-outline-variant text-secondary hover:bg-surface hover:border-secondary/60 font-body text-[14px] leading-[20px] font-semibold transition-colors duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pelajari Cost-Per-Wear
          </button>
        </div>

        {/* Inline CPW Explainer */}
        {cpwOpen && (
          <div
            id="cpw-info-panel"
            className="w-full max-w-md rounded-lg bg-surface border border-outline p-4 text-left flex flex-col gap-gutter-xs"
          >
            <span className="font-headline text-[16px] leading-[22px] font-semibold text-primary">
              Apa itu Cost-Per-Wear (CPW)?
            </span>
            <p className="font-body text-[12px] leading-[18px] text-on-surface-variant text-pretty">
              CPW menghitung biaya nyata setiap kali kamu memakai suatu item:{' '}
              <strong className="text-on-surface">Harga Beli ÷ Jumlah Pemakaian</strong>. Semakin
              sering dipakai, semakin rendah nilai CPW-nya.
            </p>
          </div>
        )}
      </section>

      {/* Bottom Feature Stepper: Three Small Dots Connected by Thin Gold Hairline */}
      <footer className="relative z-10 w-full max-w-md mx-auto pt-8">
        <div className="relative flex items-start justify-between">
          <div
            aria-hidden="true"
            className="absolute top-1.5 left-[16%] right-[16%] h-px bg-primary/30"
          />

          <button
            type="button"
            onClick={() => onNavigate('lemari')}
            className="relative z-10 flex flex-col items-center gap-gutter-sm w-1/3 text-center group cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary rounded-md"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-background group-hover:scale-125 transition-transform" />
            <span className="font-body text-[12px] leading-[16px] font-semibold tracking-[0.25px] text-on-surface-variant group-hover:text-on-surface transition-colors">
              Catat Koleksi
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ootd')}
            className="relative z-10 flex flex-col items-center gap-gutter-sm w-1/3 text-center group cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary rounded-md"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-background group-hover:scale-125 transition-transform" />
            <span className="font-body text-[12px] leading-[16px] font-semibold tracking-[0.25px] text-on-surface-variant group-hover:text-on-surface transition-colors">
              Log OOTD
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('statistik')}
            className="relative z-10 flex flex-col items-center gap-gutter-sm w-1/3 text-center group cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary rounded-md"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-background group-hover:scale-125 transition-transform" />
            <span className="font-body text-[12px] leading-[16px] font-semibold tracking-[0.25px] text-on-surface-variant group-hover:text-on-surface transition-colors">
              Hitung CPW
            </span>
          </button>
        </div>
      </footer>
    </main>
  );
}
