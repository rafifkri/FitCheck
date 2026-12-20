import { ChangeEvent, FormEvent, useState } from 'react';
import { COLOR_SWATCHES } from '../constants/colors';
import {
  SleeveType,
  WardrobeCategory,
  WardrobeItem,
  WardrobeStatus,
} from '../types/wardrobe';
import { getTodayIso } from '../utils/formatters';
import { GarmentImage } from './GarmentImage';
import { HangerIcon } from './HangerLogo';

interface TambahItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveItem: (item: Omit<WardrobeItem, 'id' | 'wearCount'>) => Promise<void>;
}

const CATEGORIES: WardrobeCategory[] = ['Top', 'Bottom', 'Footwear', 'Outer'];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung'));
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function TambahItemModal({ isOpen, onClose, onSaveItem }: TambahItemModalProps) {
  const [name, setName] = useState('Kaos Polos Heavyweight');
  const [brand, setBrand] = useState('Uniqlo');
  const [price, setPrice] = useState('149000');
  const [purchaseDate, setPurchaseDate] = useState('2026-11-18');
  const [selectedColorIndex, setSelectedColorIndex] = useState(2); // Abu-abu
  const [size, setSize] = useState('M');
  const [category, setCategory] = useState<WardrobeCategory>('Top');
  const [sleeveType, setSleeveType] = useState<SleeveType>('pendek');
  const [status, setStatus] = useState<WardrobeStatus>('BERSIH');

  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [photoMeta, setPhotoMeta] = useState<{ name: string; sizeLabel: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('Ukuran file maksimal 5 MB.');
      return;
    }
    try {
      setErrorMessage(null);
      const dataUrl = await compressImageToDataUrl(file);
      setPhotoUrl(dataUrl);
      setPhotoMeta({
        name: file.name,
        sizeLabel: formatFileSize(file.size),
      });
    } catch {
      setErrorMessage('Gagal memproses foto. Gunakan format JPG atau PNG.');
    }
  };

  const handleClearPhoto = () => {
    setPhotoUrl('');
    setPhotoMeta(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const trimmedName = name.trim();
    const trimmedBrand = brand.trim();
    const parsedPrice = parseInt(price, 10);

    if (!trimmedName) {
      setErrorMessage('Nama item wajib diisi.');
      return;
    }
    if (!trimmedBrand) {
      setErrorMessage('Brand wajib diisi.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setErrorMessage('Harga beli harus berupa angka yang valid.');
      return;
    }

    const swatch = COLOR_SWATCHES[selectedColorIndex] ?? COLOR_SWATCHES[2];

    setIsSaving(true);
    try {
      await onSaveItem({
        name: trimmedName,
        brand: trimmedBrand,
        category,
        price: parsedPrice,
        status,
        imageUrl: photoUrl,
        colorHex: swatch.hex,
        colorName: swatch.name,
        size,
        purchaseDate: purchaseDate || getTodayIso(),
        ...(category === 'Top' ? { sleeveType } : {}),
      });
      setErrorMessage(null);
      onClose();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menyimpan item.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6 overflow-y-auto"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-surface border border-outline rounded-lg shadow-[0_16px_40px_rgba(4,12,24,0.45)] overflow-hidden my-auto"
      >
        {/* Modal Header */}
        <header className="px-7 py-5 border-b border-outline flex items-center justify-between gap-gutter-md">
          <h2
            id="modal-title"
            className="font-headline text-[22px] leading-[28px] tracking-[-0.25px] font-bold text-on-surface"
          >
            Tambah Item Baru
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        {/* Two-Column Modal Body */}
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="p-7 grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
            {/* Left Column: Photo Upload Dropzone & Thumbnail Preview */}
            <div className="md:col-span-5 flex flex-col gap-gutter-md">
              <label
                htmlFor="item-photo-input"
                className="flex-1 min-h-[260px] rounded-lg border border-dashed border-outline-variant bg-surface-container-low hover:border-primary/60 hover:bg-surface-container-high/30 transition-colors duration-150 ease-out flex flex-col items-center justify-center gap-gutter-sm p-6 text-center cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-secondary"
              >
                <input
                  id="item-photo-input"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
                <HangerIcon className="w-9 h-9 text-primary/85 mb-1" strokeWidth={1.6} />
                <span className="font-headline text-[16px] leading-[22px] font-semibold text-on-surface">
                  Pilih foto item
                </span>
                <span className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                  JPG atau PNG, maks. 5 MB
                </span>
              </label>

              {photoMeta && photoUrl && (
                <div className="rounded-lg bg-surface-container-low border border-outline p-3 flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div className="w-12 h-12 rounded-md overflow-hidden border border-outline shrink-0">
                      <GarmentImage
                        src={photoUrl}
                        alt="Pratinjau foto item"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-body text-[12px] leading-[16px] font-semibold text-on-surface truncate">
                        {photoMeta.name}
                      </span>
                      <span className="font-body text-[12px] leading-[18px] text-on-surface-variant tabular-nums">
                        {photoMeta.sizeLabel}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearPhoto}
                    aria-label="Hapus foto pratinjau"
                    className="w-8 h-8 rounded-md flex items-center justify-center text-on-surface-variant hover:text-warning hover:bg-warning-container/60 transition-colors duration-150 ease-out shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              )}
            </div>

            {/* Right Column: Item Details Form */}
            <div className="md:col-span-7 flex flex-col gap-gutter-md">
              {/* Nama Item & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="nama-item"
                    className="font-body text-[12px] leading-[16px] font-semibold text-on-surface"
                  >
                    Nama Item
                  </label>
                  <input
                    id="nama-item"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Kaos Thrift Uniqlo"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline text-on-surface placeholder:text-on-surface-variant font-body text-[14px] leading-[20px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150 ease-out"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="brand-item"
                    className="font-body text-[12px] leading-[16px] font-semibold text-on-surface"
                  >
                    Brand
                  </label>
                  <input
                    id="brand-item"
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Contoh: Uniqlo, Converse"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline text-on-surface placeholder:text-on-surface-variant font-body text-[14px] leading-[20px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150 ease-out"
                  />
                </div>
              </div>

              {/* Harga Beli & Tanggal Beli */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="harga-beli"
                    className="font-body text-[12px] leading-[16px] font-semibold text-on-surface"
                  >
                    Harga Beli (Rp)
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 font-body text-[14px] text-on-surface-variant pointer-events-none">
                      Rp
                    </span>
                    <input
                      id="harga-beli"
                      type="number"
                      min="0"
                      step="1000"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="150000"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline text-on-surface placeholder:text-on-surface-variant font-body text-[14px] leading-[20px] tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150 ease-out"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="tanggal-beli"
                    className="font-body text-[12px] leading-[16px] font-semibold text-on-surface"
                  >
                    Tanggal Beli
                  </label>
                  <input
                    id="tanggal-beli"
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline text-on-surface font-body text-[14px] leading-[20px] tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150 ease-out"
                  />
                </div>
              </div>

              {/* CPW Helper Text */}
              <p className="font-body text-[12px] leading-[18px] text-on-surface-variant -mt-2">
                CPW akan dihitung otomatis dari harga dan jumlah pemakaian.
              </p>

              {/* Color Swatches & Size Dropdown */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-start">
                <div className="sm:col-span-7 flex flex-col gap-gutter-xs">
                  <span className="font-body text-[12px] leading-[16px] font-semibold text-on-surface">
                    Warna
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Pilih warna item"
                    className="flex flex-wrap items-center gap-2.5 py-1.5"
                  >
                    {COLOR_SWATCHES.map((swatch, idx) => {
                      const active = selectedColorIndex === idx;
                      return (
                        <button
                          key={swatch.name}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          aria-label={swatch.name}
                          onClick={() => setSelectedColorIndex(idx)}
                          className={
                            active
                              ? 'w-7 h-7 rounded-full ring-2 ring-primary ring-offset-2 ring-offset-surface hover:scale-110 transition-transform duration-150 cursor-pointer'
                              : 'w-7 h-7 rounded-full border border-outline-variant hover:scale-110 transition-transform duration-150 cursor-pointer'
                          }
                          style={{ backgroundColor: swatch.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-5 flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="ukuran-item"
                    className="font-body text-[12px] leading-[16px] font-semibold text-on-surface"
                  >
                    Ukuran
                  </label>
                  <select
                    id="ukuran-item"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline text-on-surface font-body text-[14px] leading-[20px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150 ease-out"
                  >
                    <option value="XS">XS</option>
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                    <option value="XXL">XXL</option>
                    <option value="39">39</option>
                    <option value="40">40</option>
                    <option value="41">41</option>
                    <option value="42">42</option>
                    <option value="43">43</option>
                  </select>
                </div>
              </div>

              {/* Segmented Control for Category */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-body text-[12px] leading-[16px] font-semibold text-on-surface">
                  Kategori
                </span>
                <div
                  role="radiogroup"
                  aria-label="Kategori item"
                  className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-surface-container-low border border-outline"
                >
                  {CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setCategory(cat)}
                        className={
                          active
                            ? 'py-2 px-3 rounded-md bg-primary text-on-primary font-body text-[12px] leading-[16px] font-semibold transition-colors duration-150 ease-out text-center whitespace-nowrap shrink-0 cursor-pointer'
                            : 'py-2 px-3 rounded-md text-on-surface-variant hover:text-on-surface font-body text-[12px] leading-[16px] font-semibold transition-colors duration-150 ease-out text-center whitespace-nowrap shrink-0 cursor-pointer'
                        }
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Extra Field ("Tipe Lengan" when Top is selected) & Status Dropdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {category === 'Top' && (
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <label
                        htmlFor="tipe-lengan"
                        className="font-body text-[12px] leading-[16px] font-semibold text-on-surface"
                      >
                        Tipe Lengan
                      </label>
                      <span className="font-body text-[11px] leading-[14px] font-semibold text-secondary">
                        Kategori Top
                      </span>
                    </div>
                    <select
                      id="tipe-lengan"
                      value={sleeveType}
                      onChange={(e) => setSleeveType(e.target.value as SleeveType)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline text-on-surface font-body text-[14px] leading-[20px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150 ease-out"
                    >
                      <option value="pendek">Lengan Pendek</option>
                      <option value="panjang">Lengan Panjang</option>
                      <option value="tiga-perempat">Lengan 3/4</option>
                      <option value="tanpa-lengan">Tanpa Lengan</option>
                    </select>
                  </div>
                )}

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="status-item"
                    className="font-body text-[12px] leading-[16px] font-semibold text-on-surface"
                  >
                    Status
                  </label>
                  <select
                    id="status-item"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as WardrobeStatus)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline text-on-surface font-body text-[14px] leading-[20px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150 ease-out"
                  >
                    <option value="BERSIH">BERSIH</option>
                    <option value="KOTOR">KOTOR</option>
                    <option value="DIPAKAI">DIPAKAI</option>
                  </select>
                </div>
              </div>

              {errorMessage && (
                <p role="alert" className="font-body text-[13px] text-error">
                  {errorMessage}
                </p>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <footer className="px-7 py-4 border-t border-outline bg-surface-container-low flex items-center justify-end gap-gutter-md">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-transparent border border-outline text-on-surface hover:bg-surface-container-high font-body text-[14px] leading-[20px] font-semibold transition-colors duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary whitespace-nowrap shrink-0 cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-lg bg-primary text-on-primary font-body text-[14px] leading-[20px] font-semibold hover:opacity-90 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Item'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
