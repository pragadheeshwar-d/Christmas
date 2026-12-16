import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../services/api';

export interface PublicCmsData {
  sections: {
    hero?: {
      badge?: string;
      titleTop?: string;
      titleBottom?: string;
      subtitle?: string;
      description?: string;
      dateLabel?: string;
      dayLabel?: string;
      timeLabel?: string;
      timeZone?: string;
      modeLabel?: string;
      platformLabel?: string;
    };
    about?: {
      heading?: string;
      intro?: string;
      description?: string;
    };
    contact?: {
      heading?: string;
      description?: string;
      email?: string;
      phone?: string;
      organizerName?: string;
    };
    registration_settings?: {
      isOpen?: boolean;
      closedMessage?: string;
      confirmationMessage?: string;
    };
  };
  schedule: Array<{ id: string; title: string; dateLabel: string; timeLabel: string; description: string }>;
  rules: Array<{ id: string; content: string }>;
  instructions: Array<{ id: string; category: string; content: string }>;
  announcements: Array<{ id: string; title: string; description: string; priority: string }>;
}

export function useCmsPublic() {
  return useQuery({
    queryKey: ['cms', 'public'],
    queryFn: async () => {
      const res = await apiFetch<PublicCmsData>('/api/cms/public');
      try {
        sessionStorage.setItem('cms_public_cache', JSON.stringify(res));
      } catch {
        // ignore storage errors
      }
      return res;
    },
    initialData: () => {
      try {
        const cached = sessionStorage.getItem('cms_public_cache');
        return cached ? (JSON.parse(cached) as PublicCmsData) : undefined;
      } catch {
        return undefined;
      }
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
