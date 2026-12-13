import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../services/api';
import { AuthUser } from '../types';

export function useAuth() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        const res = await apiFetch<{ user: AuthUser }>('/api/auth/me');
        return res.user;
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 30_000,
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiFetch('/api/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      queryClient.setQueryData(['auth', 'me'], null);
    },
  });

  return {
    user: data ?? null,
    isLoading,
    logout: () => logoutMutation.mutateAsync(),
  };
}
