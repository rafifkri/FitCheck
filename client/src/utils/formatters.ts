const INDONESIAN_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatRp(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return 'Rp' + safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function calculateCpw(price: number, wearCount: number): number | null {
  if (wearCount <= 0) return null;
  return Math.round(price / wearCount);
}

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate;
  }
  const [year, monthStr, dayStr] = isoDate.split('-');
  const monthIdx = parseInt(monthStr, 10) - 1;
  const dayNum = parseInt(dayStr, 10);
  const monthLabel = INDONESIAN_MONTHS[monthIdx] ?? monthStr;
  return `${dayNum} ${monthLabel} ${year}`;
}

/** Tanggal hari ini (zona waktu perangkat) dalam format YYYY-MM-DD. */
export function getTodayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
