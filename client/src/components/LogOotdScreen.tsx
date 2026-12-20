import { useMemo, useState } from 'react';
import { OotdLogEntry, WardrobeItem } from '../types/wardrobe';
import { formatIndonesianDate, formatRp, getTodayIso } from '../utils/formatters';
import { GarmentImage } from './GarmentImage';

interface LogOotdScreenProps {
  items: WardrobeItem[];
  ootdLogs: OotdLogEntry[];
  onSaveLog: (date: string, itemIds: string[]) => Promise<OotdLogEntry | null>;
  onDeleteLog: (logId: string) => void;
}

export function LogOotdScreen({
  items,
  ootdLogs,
  onSaveLog,
  onDeleteLog,
}: LogOotdScreenProps) {
  const [selectedDate, setSelectedDate] = useState(getTodayIso);
  const [checklistSearch, setChecklistSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const filteredItems = useMemo(() => {
    const q = checklistSearch.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        it.brand.toLowerCase().includes(q)
    );
  }, [items, checklistSearch]);

  const selectedItems = useMemo(() => {
    const set = new Set(selectedIds);
    return items.filter((it) => set.has(it.id));
  }, [items, selectedIds]);

  const totalOutfitValue = useMemo(
    () => selectedItems.reduce((sum, it) => sum + it.price, 0),
    [selectedItems]
  );

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setSavedNotice(null);
    setSaveError(null);
  };

  const handleSave = async () => {
    if (selectedItems.length === 0 || isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const result = await onSaveLog(
        selectedDate,
        selectedItems.map((it) => it.id)
      );
      if (result) {
        setSavedNotice(
          `Log OOTD untuk ${formatIndonesianDate(selectedDate)} (${selectedItems.length} item) berhasil disimpan!`
        );
        setSelectedIds([]);
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Gagal menyimpan log OOTD.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {/* Page Header with Date Picker */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-[28px] leading-[36px] tracking-[-0.5px] font-bold text-on-surface">
            Log OOTD Hari Ini
          </h1>
          <p className="font-body text-[14px] leading-[20px] text-on-surface-variant">
            Pilih item yang Anda kenakan hari ini untuk memperbarui jumlah pemakaian dan CPW
            otomatis.
          </p>
        </div>

        {/* Date Picker */}
        <label className="flex items-center gap-gutter-sm bg-surface border border-outline rounded-lg px-4 py-2 cursor-pointer">
          <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
            calendar_today
          </span>
          <span className="font-body text-[14px] leading-[20px] font-semibold text-on-surface tabular-nums whitespace-nowrap">
            {formatIndonesianDate(selectedDate)}
          </span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            aria-label="Tanggal Log OOTD"
            className="w-6 h-6 p-0 border-0 bg-transparent text-transparent focus:ring-0 cursor-pointer"
          />
        </label>
      </section>

      {/* Two-Panel Layout */}
      <section
        aria-label="Pemilihan item OOTD"
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
      >
        {/* Left Panel: Pilih Item yang Dipakai */}
        <div className="lg:col-span-7 bg-surface border border-outline rounded-lg p-6 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
              Pilih Item yang Dipakai
            </h2>
            <span className="font-body text-[12px] leading-[16px] font-semibold text-primary tabular-nums">
              {selectedItems.length} dipilih
            </span>
          </div>

          {/* Panel Search Box */}
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={checklistSearch}
              onChange={(e) => setChecklistSearch(e.target.value)}
              aria-label="Cari item untuk OOTD"
              placeholder="Cari item di lemari..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-container-low border border-outline text-on-surface placeholder:text-on-surface-variant font-body text-[14px] leading-[20px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150 ease-out"
            />
          </div>

          {/* Scrollable Checklist */}
          <div className="flex flex-col gap-gutter-sm max-h-[440px] overflow-y-auto pr-1">
            {filteredItems.length === 0 ? (
              <p className="py-8 text-center font-body text-[14px] text-on-surface-variant">
                Tidak ada item yang cocok dengan pencarian Anda.
              </p>
            ) : (
              filteredItems.map((item) => {
                const checked = selectedIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={
                      checked
                        ? 'flex items-center justify-between gap-gutter-md p-3 rounded-lg border border-primary bg-primary-container/25 cursor-pointer transition-colors duration-150 ease-out'
                        : 'flex items-center justify-between gap-gutter-md p-3 rounded-lg border border-outline bg-surface-container-low hover:border-outline-variant cursor-pointer transition-colors duration-150 ease-out'
                    }
                  >
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <div className="w-12 h-12 rounded-md overflow-hidden border border-outline shrink-0">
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
                          {formatRp(item.price)} · {item.wearCount}x dipakai
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-gutter-md shrink-0">
                      <span className="font-body text-[11px] leading-[14px] font-semibold text-secondary">
                        {item.category}
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelection(item.id)}
                        className="sr-only"
                      />
                      <span
                        className={
                          checked
                            ? 'w-5 h-5 rounded-sm bg-primary text-on-primary flex items-center justify-center transition-colors duration-150'
                            : 'w-5 h-5 rounded-sm border border-outline-variant bg-surface flex items-center justify-center text-transparent transition-colors duration-150'
                        }
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          check
                        </span>
                      </span>
                    </div>
                  </label>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel: Sticky Summary Card "Outfit Hari Ini" */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-surface border border-outline rounded-lg p-6 flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
              Outfit Hari Ini
            </h2>
            <span className="font-body text-[11px] leading-[14px] font-semibold text-on-surface-variant tabular-nums">
              {formatIndonesianDate(selectedDate)}
            </span>
          </div>

          {selectedItems.length === 0 ? (
            <p className="py-6 text-center font-body text-[13px] text-on-surface-variant border border-dashed border-outline rounded-md">
              Pilih minimal 1 item di panel kiri untuk merangkai outfit hari ini.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-outline">
              {selectedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-gutter-md py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div className="w-12 h-12 rounded-md overflow-hidden border border-outline shrink-0">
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
                      <span className="font-body text-[12px] leading-[18px] text-secondary">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <span className="font-body text-[12px] leading-[16px] font-semibold text-on-surface tabular-nums shrink-0">
                    {formatRp(item.price)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Total Nilai Outfit */}
          <div className="pt-4 border-t border-outline flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-[16px] leading-[22px] font-semibold text-on-surface tabular-nums">
              Total nilai outfit: {formatRp(totalOutfitValue)}
            </span>
          </div>

          {savedNotice && (
            <div
              role="status"
              className="rounded-md bg-success-container border border-success/30 px-3.5 py-2.5 text-[12px] font-medium text-on-success-container"
            >
              {savedNotice}
            </div>
          )}

          {saveError && (
            <div
              role="alert"
              className="rounded-md bg-warning-container border border-warning/30 px-3.5 py-2.5 text-[12px] font-medium text-on-warning-container"
            >
              {saveError}
            </div>
          )}

          <button
            type="button"
            disabled={selectedItems.length === 0 || isSaving}
            onClick={handleSave}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-lg bg-primary text-on-primary font-body text-[14px] leading-[20px] font-semibold hover:opacity-90 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary cursor-pointer"
          >
            {isSaving ? 'Menyimpan...' : 'Simpan Log OOTD'}
          </button>
        </aside>
      </section>

      {/* Below Both Panels: Riwayat Log */}
      <section
        aria-label="Riwayat log OOTD"
        className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
            Riwayat Log
          </h2>
          <span className="font-body text-[12px] text-on-surface-variant tabular-nums">
            {ootdLogs.length} catatan
          </span>
        </div>

        {ootdLogs.length === 0 ? (
          <p className="py-6 text-center font-body text-[14px] text-on-surface-variant">
            Belum ada riwayat OOTD yang dicatat.
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-outline">
            {ootdLogs.map((log) => (
              <div
                key={log.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md">
                  <span className="font-body text-[14px] leading-[20px] font-semibold text-on-surface tabular-nums">
                    {formatIndonesianDate(log.date)}
                  </span>
                  <span className="font-body text-[12px] leading-[18px] text-on-surface-variant tabular-nums">
                    {log.itemNames.length} item · {formatRp(log.totalValue)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  {log.itemNames.map((itemName, idx) => (
                    <span
                      key={`${log.id}-${idx}`}
                      className="inline-flex items-center px-2.5 py-1 rounded-md bg-surface-container-low text-on-surface-variant font-body text-[11px] leading-[14px] font-semibold"
                    >
                      {itemName}
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    aria-label={`Hapus log tanggal ${formatIndonesianDate(log.date)}`}
                    className="w-7 h-7 rounded-md flex items-center justify-center text-on-surface-variant hover:text-warning hover:bg-warning-container/60 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
