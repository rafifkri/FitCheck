interface HangerIconProps {
  className?: string;
  strokeWidth?: number;
}

export function HangerIcon({ className = 'w-6 h-6', strokeWidth = 2 }: HangerIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 6a2 2 0 1 0-2-2c0 1.02.9 1.6 2 2v2" />
      <path d="M12 8L3.5 14.5A1.5 1.5 0 0 0 4.4 17h15.2a1.5 1.5 0 0 0 .9-2.5L12 8z" />
    </svg>
  );
}
