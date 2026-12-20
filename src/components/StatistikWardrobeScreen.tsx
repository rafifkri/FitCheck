import { useMemo } from 'react';
import { WardrobeItem } from '../types/wardrobe';
import { calculateCpw, formatRp } from '../utils/formatters';
import { GarmentImage } from './GarmentImage';

interface StatistikWardrobeScreenProps {
  items: WardrobeItem[];
  metrics: {
    totalItems: number;
    totalValue: number;
    averageCpw: number;
    unwornCount: number;
  };
}

export function StatistikWardrobeScreen({ items, metrics }: StatistikWardrobeScreenProps) {
  const mostWorthIt = useMemo(() => {
    return items
      .filter((it) => it.wearCount > 0)
      .map((it) => ({
        ...it,
        cpw: calculateCpw(it.price, it.wearCount) ?? it.price,
      }))
      .sort((a, b) => a.cpw - b.cpw || b.wearCount - a.wearCount)
      .slice(0, 4);
  }, [items]);

  const needsAttention = useMemo(() => {
    return items
      .map((it) => ({
        ...it,
        effectiveCpw: calculateCpw(it.price, it.wearCount) ?? it.price,
      }))
      .sort((a, b) => {
        if (a.wearCount === 0 && b.wearCount > 0) return -1;
        if (b.wearCount === 0 && a.wearCount > 0) return 1;
        return b.effectiveCpw - a.effectiveCpw;
      })
      .slice(0, 4);
  }, [items]);

  return (
    <>
      {/* Page Title */}
      <section className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-[28px] leading-[36px] tracking-[-0.5px] font-bold text-on-surface">
          Statistik Wardrobe
        </h1>
      </section>

      {/* Top Row: Four KPI Cards */}
      <section
        aria-label="Ringkasan metrik wardrobe"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        <article className="bg-surface border border-outline rounded-lg px-5 py-4 flex flex-col justify-between gap-gutter-xs h-full">
          <span className="font-body text-[12px] leading-[18px] text-on-surface-variant">
            Total Item
          </span>
          <span className="font-headline text-[22px] leading-[28px] tracking-[-0.25px] font-bold text-on-surface tabular-nums">
            {metrics.totalItems}
          </span>
        </article>

        <article className="bg-surface border border-outline rounded-lg px-5 py-4 flex flex-col justify-between gap-gutter-xs h-full">
          <span className="font-body text-[12px] leading-[18px] text-on-surface-variant">
            Total Nilai Wardrobe
          </span>
          <span className="font-headline text-[22px] leading-[28px] tracking-[-0.25px] font-bold text-on-surface tabular-nums">
            {formatRp(metrics.totalValue)}
          </span>
        </article>

        <article className="bg-surface border border-outline rounded-lg px-5 py-4 flex flex-col justify-between gap-gutter-xs h-full">
          <span className="font-body text-[12px] leading-[18px] text-on-surface-variant">
            Rata-rata CPW
          </span>
          <span className="font-headline text-[22px] leading-[28px] tracking-[-0.25px] font-bold text-primary tabular-nums">
            {formatRp(metrics.averageCpw)}
          </span>
        </article>

        <article className="bg-surface border border-warning/40 rounded-lg px-5 py-4 flex flex-col justify-between gap-gutter-xs h-full">
          <span className="font-body text-[12px] leading-[18px] text-on-surface-variant">
            Item Belum Dipakai
          </span>
          <span className="font-headline text-[22px] leading-[28px] tracking-[-0.25px] font-bold text-warning tabular-nums">
            {metrics.unwornCount}
          </span>
        </article>
      </section>

      {/* Middle Section: Two Side-by-Side Ranking Lists */}
      <section
        aria-label="Peringkat efisiensi item"
        className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch"
      >
        {/* Left List: Most Worth It */}
        <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-gutter-md h-full">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
              Most Worth It
            </h2>
            <span className="font-body text-[12px] leading-[18px] text-secondary">
              CPW terendah
            </span>
          </div>

          {mostWorthIt.length === 0 ? (
            <p className="py-8 text-center font-body text-[14px] text-on-surface-variant">
              Catat pemakaian OOTD terlebih dahulu untuk melihat item paling hemat.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-outline">
              {mostWorthIt.map((item, idx) => (
                <div
                  key={item.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span className="font-headline text-[16px] leading-[22px] font-semibold text-primary tabular-nums w-5 shrink-0">
                      {idx + 1}.
                    </span>
                    <div className="w-11 h-11 rounded-md overflow-hidden border border-outline shrink-0">
                      <GarmentImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-headline text-[16px] leading-[22px] font-semibold text-on-surface truncate">
                        {item.name}
                      </span>
                      <span className="font-body text-[12px] leading-[18px] text-on-surface-variant tabular-nums">
                        {item.wearCount}x dipakai
                      </span>
                    </div>
                  </div>
                  <span className="font-body text-[12px] leading-[16px] font-semibold text-success tabular-nums shrink-0">
                    CPW {formatRp(item.cpw)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right List: Perlu Perhatian */}
        <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-gutter-md h-full">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
              Perlu Perhatian
            </h2>
            <span className="font-body text-[12px] leading-[18px] text-warning">
              CPW tinggi / belum dipakai
            </span>
          </div>

          {needsAttention.length === 0 ? (
            <p className="py-8 text-center font-body text-[14px] text-on-surface-variant">
              Belum ada item untuk dianalisis.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-outline">
              {needsAttention.map((item, idx) => (
                <div
                  key={item.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span className="font-headline text-[16px] leading-[22px] font-semibold text-warning tabular-nums w-5 shrink-0">
                      {idx + 1}.
                    </span>
                    <div className="w-11 h-11 rounded-md overflow-hidden border border-outline shrink-0">
                      <GarmentImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-headline text-[16px] leading-[22px] font-semibold text-on-surface truncate">
                        {item.name}
                      </span>
                      <span className="font-body text-[12px] leading-[18px] text-on-surface-variant tabular-nums">
                        {item.wearCount}x dipakai
                      </span>
                    </div>
                  </div>
                  <span className="font-body text-[12px] leading-[16px] font-semibold text-warning tabular-nums shrink-0">
                    CPW {formatRp(item.effectiveCpw)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
