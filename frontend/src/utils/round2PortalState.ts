import { useEffect, useState } from 'react';

export const WHATSAPP_GROUP_URL =
  'https://chat.whatsapp.com/HosGkQ1dhAgFX4jfp9pbLH?s=sh&p=i&iam=2';

export const ROUND2_PORTAL_URL = 'https://gdg-christmas-prompt.vercel.app/';

export const ROUND2_START_MS = new Date('2026-12-25T00:00:00+05:30').getTime();
export const ROUND2_END_MS = new Date('2026-12-25T23:59:59+05:30').getTime();

// Default demo organizer PIN — replace or connect to backend auth as needed.
export const ADMIN_DEMO_PIN = 'GDG2026';

const STORAGE_KEY = 'techxmas_round2_portal_enabled';
const EVENT_NAME = 'round2-portal-toggle';

export function getRound2PortalEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setRound2PortalEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: enabled }));
}

export function useRound2PortalEnabled(): [boolean, (next: boolean) => void] {
  const [enabled, setEnabled] = useState<boolean>(getRound2PortalEnabled);

  useEffect(() => {
    const onToggle = (ev: Event) => {
      const custom = ev as CustomEvent<boolean>;
      if (typeof custom.detail === 'boolean') {
        setEnabled(custom.detail);
      } else {
        setEnabled(getRound2PortalEnabled());
      }
    };
    window.addEventListener(EVENT_NAME, onToggle);
    return () => window.removeEventListener(EVENT_NAME, onToggle);
  }, []);

  return [enabled, setRound2PortalEnabled];
}
