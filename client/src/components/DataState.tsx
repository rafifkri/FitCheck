interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Memuat data lemari...' }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-gutter-md py-24 text-center"
    >
      <span
        aria-hidden="true"
        className="w-8 h-8 rounded-full border-2 border-outline border-t-primary animate-spin"
      />
      <p className="font-body text-[14px] leading-[20px] text-on-surface-variant">{label}</p>
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-gutter-md py-24 text-center"
    >
      <span className="material-symbols-outlined text-[36px] text-warning" aria-hidden="true">
        cloud_off
      </span>
      <div className="flex flex-col gap-gutter-xs max-w-md">
        <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
          Data tidak dapat dimuat
        </h2>
        <p className="font-body text-[14px] leading-[20px] text-on-surface-variant text-pretty">
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center px-5 py-2.5 rounded-lg bg-primary text-on-primary font-body text-[14px] leading-[20px] font-semibold hover:opacity-90 transition-opacity duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary cursor-pointer"
      >
        Coba Lagi
      </button>
    </div>
  );
}

interface SyncBannerProps {
  message: string;
  onDismiss: () => void;
}

export function SyncBanner({ message, onDismiss }: SyncBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-gutter-md rounded-lg bg-warning-container border border-warning/30 px-4 py-3"
    >
      <p className="font-body text-[13px] leading-[18px] font-medium text-on-warning-container">
        {message}
      </p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup pemberitahuan"
        className="shrink-0 text-on-warning-container hover:opacity-70 transition-opacity cursor-pointer"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          close
        </span>
      </button>
    </div>
  );
}
