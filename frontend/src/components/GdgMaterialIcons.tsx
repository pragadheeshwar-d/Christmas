interface IconProps {
  className?: string;
}

export function GoogleVerifiedCheckIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#34A853" />
      <path
        d="M8 12.4L10.8 15.2L16.3 9.4"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleTrophyIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M7 4H17V9C17 11.7614 14.7614 14 12 14C9.23858 14 7 11.7614 7 9V4Z"
        stroke="#FBBC05"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 6H4.5C4.5 9.2 5.6 10.8 7.5 11.2M17 6H19.5C19.5 9.2 18.4 10.8 16.5 11.2"
        stroke="#FBBC05"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 14V18M8.5 20H15.5M9.5 18H14.5"
        stroke="#FBBC05"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleRankedListIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M9 6H20M9 12H20M9 18H20"
        stroke="#4285F4"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="5" cy="6" r="1.5" fill="#4285F4" />
      <circle cx="5" cy="12" r="1.5" fill="#4285F4" />
      <circle cx="5" cy="18" r="1.5" fill="#4285F4" />
    </svg>
  );
}

export function GdgChampionCrownBadge({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3.5 17.5L5.2 7.5L9.8 11.5L12 5.2L14.2 11.5L18.8 7.5L20.5 17.5H3.5Z"
        fill="#FBBC05"
        stroke="#B06000"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <rect x="4" y="18.2" width="16" height="2.4" rx="1.2" fill="#4285F4" />
      <circle cx="12" cy="4.2" r="1.5" fill="#EA4335" />
      <circle cx="4.8" cy="6.8" r="1.2" fill="#34A853" />
      <circle cx="19.2" cy="6.8" r="1.2" fill="#4285F4" />
    </svg>
  );
}

export function GdgSilverMedalBadge({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M8.5 3L11.2 9.5H12.8L15.5 3"
        stroke="#4285F4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="14.5" r="6.2" fill="#E8F0FE" stroke="#4285F4" strokeWidth="1.9" />
      <path
        d="M12 11.4L13 13.4L15.2 13.7L13.6 15.2L14 17.4L12 16.3L10 17.4L10.4 15.2L8.8 13.7L11 13.4L12 11.4Z"
        fill="#4285F4"
      />
    </svg>
  );
}

export function GdgBronzeMedalBadge({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M8.5 3L11.2 9.5H12.8L15.5 3"
        stroke="#34A853"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="14.5" r="6.2" fill="#E6F4EA" stroke="#34A853" strokeWidth="1.9" />
      <path
        d="M12 11.4L13 13.4L15.2 13.7L13.6 15.2L14 17.4L12 16.3L10 17.4L10.4 15.2L8.8 13.7L11 13.4L12 11.4Z"
        fill="#34A853"
      />
    </svg>
  );
}

export function GeminiSparkleIcon({
  className = 'w-4 h-4',
  color = '#FBBC05',
}: IconProps & { color?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.5C12.7 7.6 16.4 11.3 21.5 12C16.4 12.7 12.7 16.4 12 21.5C11.3 16.4 7.6 12.7 2.5 12C7.6 11.3 11.3 7.6 12 2.5Z"
        fill={color}
      />
    </svg>
  );
}

export function GoogleSearchIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="#4285F4" strokeWidth="2.1" />
      <path d="M16 16L20 20" stroke="#4285F4" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function GoogleCloseIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GooglePersonIcon({ className = 'w-3.5 h-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.5" stroke="#5F6368" strokeWidth="2" />
      <path
        d="M5.5 19.2C6.4 15.8 8.9 14 12 14C15.1 14 17.6 15.8 18.5 19.2"
        stroke="#5F6368"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GoogleVerifiedReviewIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.5 6.5C4.5 5.4 5.4 4.5 6.5 4.5H17.5C18.6 4.5 19.5 5.4 19.5 6.5V14.5C19.5 15.6 18.6 16.5 17.5 16.5H10L5.8 19.8C5.1 20.3 4.5 19.8 4.5 19V6.5Z"
        stroke="#4285F4"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9 10.6L11.1 12.6L15.2 8.4"
        stroke="#4285F4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleZoomInIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6" stroke="currentColor" strokeWidth="2" />
      <path d="M15 15L19.5 19.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M10.5 8V13M8 10.5H13"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GoogleChevronLeftIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M14.5 6L8.5 12L14.5 18"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleChevronRightIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M9.5 6L15.5 12L9.5 18"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleMailIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="2.2"
        stroke="#1A73E8"
        strokeWidth="2"
      />
      <path
        d="M4.2 6.8L12 12.6L19.8 6.8"
        stroke="#1A73E8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleCheckIcon({ className = 'w-3.5 h-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5.5 12.5L10 17L18.5 7.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
