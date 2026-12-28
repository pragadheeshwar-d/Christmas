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

export function GoogleHeartIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 20.2C12 20.2 4 15.1 4 9.3C4 6.6 6.1 4.5 8.7 4.5C10.2 4.5 11.4 5.2 12 6.3C12.6 5.2 13.8 4.5 15.3 4.5C17.9 4.5 20 6.6 20 9.3C20 15.1 12 20.2 12 20.2Z"
        stroke="#EA4335"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleHeartSparkleIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M11.5 19.6C11.5 19.6 4.2 14.9 4.2 9.5C4.2 7 6.1 5 8.5 5C9.9 5 11 5.7 11.5 6.7C12 5.7 13.1 5 14.5 5C16.9 5 18.8 7 18.8 9.5C18.8 14.9 11.5 19.6 11.5 19.6Z"
        fill="#EA4335"
      />
      <path
        d="M19.5 2.5C19.8 4.1 20.9 5.2 22.5 5.5C20.9 5.8 19.8 6.9 19.5 8.5C19.2 6.9 18.1 5.8 16.5 5.5C18.1 5.2 19.2 4.1 19.5 2.5Z"
        fill="#FBBC05"
      />
    </svg>
  );
}

export function GoogleGroupsIcon({
  className = 'w-5 h-5',
  color = '#4285F4',
}: IconProps & { color?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="9" cy="8.5" r="3" stroke={color} strokeWidth="2" />
      <path
        d="M3.5 18.5C4.2 15.7 6.3 14.2 9 14.2C11.7 14.2 13.8 15.7 14.5 18.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="16.5" cy="9.5" r="2.2" stroke={color} strokeWidth="1.8" />
      <path
        d="M16.2 14.3C18.3 14.5 19.9 15.9 20.5 18.2"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GoogleWorkspacePremiumIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="9.5" r="5.5" stroke="#FBBC05" strokeWidth="2" />
      <path
        d="M12 6.9L12.8 8.5L14.6 8.8L13.3 10L13.6 11.8L12 10.9L10.4 11.8L10.7 10L9.4 8.8L11.2 8.5L12 6.9Z"
        fill="#FBBC05"
      />
      <path
        d="M8.5 14.2L7 20.5L12 18.2L17 20.5L15.5 14.2"
        stroke="#FBBC05"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleRocketLaunchIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M14.5 4.2C17.2 3.8 19.8 4.2 19.8 4.2C19.8 4.2 20.2 6.8 19.8 9.5C19.3 12.6 16.9 15.5 13.7 17.2L6.8 10.3C8.5 7.1 11.4 4.7 14.5 4.2Z"
        stroke="#34A853"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="14.8" cy="9.2" r="1.5" fill="#34A853" />
      <path
        d="M9.5 13L6.2 13.6L4.5 16L7.6 16.4M11 14.5L10.4 17.8L8 19.5L7.6 16.4"
        stroke="#34A853"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GooglePaletteSparkleIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M10.5 3.5C11.1 7.6 14.2 10.7 18.3 11.3C14.2 11.9 11.1 15 10.5 19.1C9.9 15 6.8 11.9 2.7 11.3C6.8 10.7 9.9 7.6 10.5 3.5Z"
        fill="#4285F4"
      />
      <path
        d="M18.2 13.5C18.5 15.4 19.8 16.7 21.7 17C19.8 17.3 18.5 18.6 18.2 20.5C17.9 18.6 16.6 17.3 14.7 17C16.6 16.7 17.9 15.4 18.2 13.5Z"
        fill="#FBBC05"
      />
    </svg>
  );
}

export function GoogleArrowForwardIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 12H19M13.5 6.5L19 12L13.5 17.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
