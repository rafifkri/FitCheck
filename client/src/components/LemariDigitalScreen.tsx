import { useMemo, useState } from 'react';
import { WardrobeCategory, WardrobeItem, WardrobeStatus } from '../types/wardrobe';
import { calculateCpw, formatIndonesianDate, formatRp } from '../utils/formatters';
import { GarmentImage } from './GarmentImage';

interface LemariDigitalScreenProps {
  items: WardrobeItem[];
  metrics: {
    totalItems: number;
    totalValue: number;
    averageCpw: number;
  };
  searchQuery: string;
  onClearSearch: () => void;
  onCycleStatus: (id: string) => void;
  onUpdateStatus: (id: string, status: WardrobeStatus) => void;
  onDeleteItem: (id: string) => void;
  onOpenAddModal: () => void;
}

const CATEGORIES: ('Semua' | WardrobeCategory)[] = [
  'Semua',
  'Top',
  'Bottom',
  'Footwear',
  'Outer',
];

function getStatusBadgeStyles(status: WardrobeStatus): string {
  switch (status) {
    case 'BERSIH':
      return 'bg-success-container text-on-success-container';
    case 'DIPAKAI':
      return 'bg-primary-container text-on-primary-container';
    case 'KOTOR':
      return 'bg-warning-container text-on-warning-container';
  }
}

export function LemariDigitalScreen({
  items,
  metrics,
  searchQuery,
  onClearSearch,
  onCycleStatus,
  onUpdateStatus,
  onDeleteItem,
  onOpenAddModal,
}: LemariDigitalScreenProps) {
  const [activeCategory, setActiveCategory] = useState<'Semua' | WardrobeCategory>('Semua');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCat = activeCategory === 'Semua' || item.category === activeCategory;
      const searchable =
        `${item.name} ${item.brand} ${item.category} ${item.status} ${item.colorName}`.toLowerCase();
      const matchesQuery = !q || searchable.includes(q);
      return matchesCat && matchesQuery;
    });
  }, [items, activeCategory, searchQuery]);

  const selectedItem = useMemo(
    () => items.find((it) => it.id === selectedItemId) ?? null,
    [items, selectedItemId]
  );

  return (
    <>
      {/* Page Title & Subtitle */}
      <section className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-[28px] leading-[36px] tracking-[-0.5px] font-bold text-on-surface">
          Lemari Digital
        </h1>
        <p className="font-body text-[14px] leading-[20px] text-on-surface-variant max-w-prose text-pretty">
          Pantau seluruh koleksi pakaian, status pemakaian, dan efisiensi biaya per pakai (CPW)
          Anda.
        </p>
      </section>

      {/* Row of Three Stat Chips */}
      <section
        aria-label="Ringkasan lemari"
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch"
      >
        <article className="bg-surface border border-outline rounded-lg px-5 py-4 flex items-baseline justify-between gap-gutter-md h-full">
          <span className="font-body text-[12px] leading-[18px] text-on-surface-variant">
            Total Item
          </span>
          <span className="font-headline text-[22px] leading-[28px] tracking-[-0.25px] font-bold text-on-surface tabular-nums">
            {metrics.totalItems}
          </span>
        </article>

        <article className="bg-surface border border-outline rounded-lg px-5 py-4 flex items-baseline justify-between gap-gutter-md h-full">
          <span className="font-body text-[12px] leading-[18px] text-on-surface-variant">
            Total Nilai
          </span>
          <span className="font-headline text-[22px] leading-[28px] tracking-[-0.25px] font-bold text-on-surface tabular-nums">
            {formatRp(metrics.totalValue)}
          </span>
        </article>

        <article className="bg-surface border border-outline rounded-lg px-5 py-4 flex items-baseline justify-between gap-gutter-md h-full">
          <span className="font-body text-[12px] leading-[18px] text-on-surface-variant">
            Rata-rata CPW
          </span>
          <span className="font-headline text-[22px] leading-[28px] tracking-[-0.25px] font-bold text-primary tabular-nums">
            {formatRp(metrics.averageCpw)}
          </span>
        </article>
      </section>

      {/* Category Filter Chips & Grid Section */}
      <section aria-label="Koleksi pakaian" className="flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div
            role="group"
            aria-label="Filter kategori"
            className="flex flex-wrap items-center gap-gutter-sm"
          >
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={
                    isSelected
                      ? 'inline-flex items-center px-4 py-2 rounded-full bg-primary text-on-primary font-body text-[12px] leading-[16px] tracking-[0.25px] font-semibold transition-colors duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary whitespace-nowrap shrink-0 cursor-pointer'
                      : 'inline-flex items-center px-4 py-2 rounded-full bg-surface border border-outline text-on-surface-variant hover:text-on-surface hover:border-outline-variant font-body text-[12px] leading-[16px] tracking-[0.25px] font-semibold transition-colors duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary whitespace-nowrap shrink-0 cursor-pointer'
                  }
                >
                  {category}
                </button>
              );
            })}
          </div>

          <span className="font-body text-[12px] leading-[18px] text-secondary tabular-nums">
            Menampilkan {filteredItems.length} dari {items.length} item
          </span>
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="bg-surface border border-outline rounded-lg p-10 flex flex-col items-center justify-center text-center gap-gutter-md">
            <p className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
              Tidak ada item yang cocok
            </p>
            <p className="font-body text-[14px] leading-[20px] text-on-surface-variant max-w-md">
              Coba ubah filter kategori atau kata kunci pencarian, atau tambahkan koleksi baru ke
              lemari Anda.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              {(activeCategory !== 'Semua' || searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('Semua');
                    onClearSearch();
                  }}
                  className="px-4 py-2 rounded-lg border border-outline text-on-surface hover:bg-surface-container-high font-body text-[14px] font-semibold cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
              <button
                type="button"
                onClick={onOpenAddModal}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-body text-[14px] font-semibold hover:opacity-90 cursor-pointer"
              >
                + Tambah Item
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch">
            {filteredItems.map((item) => {
              const cpw = calculateCpw(item.price, item.wearCount);
              return (
                <article
                  key={item.id}
                  className="bg-surface border border-outline rounded-lg p-3.5 hover:border-outline-variant transition-colors duration-150 ease-out flex flex-col gap-gutter-md h-full"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedItemId(item.id)}
                    className="w-full aspect-[4/5] rounded-md overflow-hidden bg-surface-container-low text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
                  >
                    <GarmentImage
                      src={item.imageUrl}
                      alt={`${item.name} dipakai`}
                      fallbackLabel={item.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>

                  <div className="flex flex-col gap-gutter-xs flex-1 px-0.5">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-body text-[12px] leading-[18px] text-on-surface-variant truncate">
                        {item.brand} · <span className="text-secondary">{item.category}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => onCycleStatus(item.id)}
                        title="Klik untuk ubah status"
                        aria-label={`Status ${item.name}: ${item.status}. Klik untuk ubah`}
                        className={`inline-flex items-center px-2 py-0.5 rounded-full font-body text-[11px] leading-[14px] tracking-[0.4px] font-semibold cursor-pointer hover:opacity-85 transition-opacity shrink-0 ${getStatusBadgeStyles(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedItemId(item.id)}
                      className="text-left cursor-pointer"
                    >
                      <h2 className="font-headline text-[16px] leading-[22px] font-semibold text-on-surface text-balance hover:text-primary transition-colors">
                        {item.name}
                      </h2>
                    </button>
                  </div>

                  <div className="pt-3 border-t border-outline flex items-center justify-between gap-gutter-sm px-0.5">
                    <div className="flex flex-col">
                      <span className="font-body text-[14px] leading-[20px] font-semibold text-on-surface tabular-nums">
                        {formatRp(item.price)}
                      </span>
                      <span className="font-body text-[12px] leading-[18px] text-on-surface-variant tabular-nums">
                        {item.wearCount}x dipakai
                      </span>
                    </div>

                    {cpw !== null ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary-container border border-primary/30 text-on-primary-container font-body text-[11px] leading-[14px] tracking-[0.4px] font-semibold tabular-nums shrink-0">
                        CPW {formatRp(cpw)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container-high border border-outline text-on-surface-variant font-body text-[11px] leading-[14px] tracking-[0.4px] font-semibold shrink-0">
                        Belum dipakai
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Item Detail Modal for managing individual items */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6 overflow-y-auto"
          onClick={() => setSelectedItemId(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-surface border border-outline rounded-lg shadow-[0_16px_40px_rgba(4,12,24,0.45)] overflow-hidden my-auto"
          >
            <header className="px-6 py-4 border-b border-outline flex items-center justify-between gap-gutter-md">
              <h2
                id="detail-modal-title"
                className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface truncate"
              >
                {selectedItem.name}
              </h2>
              <button
                type="button"
                aria-label="Tutup detail item"
                onClick={() => setSelectedItemId(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <div className="p-6 flex flex-col gap-gutter-md">
              <div className="flex items-start gap-gutter-md">
                <div className="w-24 h-28 rounded-md overflow-hidden bg-surface-container-low border border-outline shrink-0">
                  <GarmentImage
                    src={selectedItem.imageUrl}
                    alt={selectedItem.name}
                    fallbackLabel={selectedItem.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                  <span className="font-body text-[13px] text-secondary font-medium">
                    {selectedItem.brand} · {selectedItem.category}
                  </span>
                  <span className="font-headline text-[20px] font-bold text-on-surface tabular-nums">
                    {formatRp(selectedItem.price)}
                  </span>
                  <span className="font-body text-[13px] text-on-surface-variant tabular-nums">
                    {selectedItem.wearCount}x dipakai ·{' '}
                    {calculateCpw(selectedItem.price, selectedItem.wearCount) !== null
                      ? `CPW ${formatRp(calculateCpw(selectedItem.price, selectedItem.wearCount)!)}`
                      : 'Belum dipakai'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm pt-2 border-t border-outline text-[13px]">
                <div className="flex flex-col gap-0.5">
                  <span className="text-on-surface-variant">Warna</span>
                  <span className="text-on-surface font-medium flex items-center gap-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-outline-variant inline-block"
                      style={{ backgroundColor: selectedItem.colorHex }}
                    />
                    {selectedItem.colorName}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-on-surface-variant">Ukuran</span>
                  <span className="text-on-surface font-medium">{selectedItem.size}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-on-surface-variant">Tanggal Beli</span>
                  <span className="text-on-surface font-medium tabular-nums">
                    {formatIndonesianDate(selectedItem.purchaseDate)}
                  </span>
                </div>
                {selectedItem.sleeveType && (
                  <div className="flex flex-col gap-0.5">
                    <span className="text-on-surface-variant">Tipe Lengan</span>
                    <span className="text-on-surface font-medium capitalize">
                      {selectedItem.sleeveType.replace('-', ' ')}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-gutter-xs pt-2 border-t border-outline">
                <span className="font-body text-[12px] font-semibold text-on-surface">
                  Ubah Status Pakaian
                </span>
                <div className="grid grid-cols-3 gap-gutter-sm">
                  {(['BERSIH', 'DIPAKAI', 'KOTOR'] as WardrobeStatus[]).map((st) => {
                    const active = selectedItem.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onUpdateStatus(selectedItem.id, st)}
                        className={
                          active
                            ? 'py-2 px-3 rounded-lg bg-primary text-on-primary font-body text-[12px] font-semibold cursor-pointer'
                            : 'py-2 px-3 rounded-lg bg-surface-container-low border border-outline text-on-surface-variant hover:text-on-surface font-body text-[12px] font-semibold cursor-pointer'
                        }
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <footer className="px-6 py-4 border-t border-outline bg-surface-container-low flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  onDeleteItem(selectedItem.id);
                  setSelectedItemId(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-warning hover:bg-warning-container/60 font-body text-[13px] font-semibold transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  delete
                </span>
                Hapus Item
              </button>
              <button
                type="button"
                onClick={() => setSelectedItemId(null)}
                className="px-5 py-2 rounded-lg bg-primary text-on-primary font-body text-[13px] font-semibold hover:opacity-90 cursor-pointer"
              >
                Selesai
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
