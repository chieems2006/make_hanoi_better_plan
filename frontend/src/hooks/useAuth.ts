import { useCallback, useEffect, useMemo } from 'react';
import { isAxiosError } from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { QUERY_KEYS } from '@/constants/query-keys.constants';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import type { LoginPayload, UserProfile } from '@/types/auth.types';
import { getDefaultRouteForRole, getSafeReturnUrl } from '@/routes/route-access';

const ACCESS_TOKEN_STORAGE_KEY = 'accessToken';

type AuthServiceWithLogout = typeof authService & {
  logout?: () => Promise<unknown>;
};

function isSessionRejected(error: unknown) {
  if (!isAxiosError(error)) return true;
  const status = error.response?.status;
  return status === 401 || status === 403 || status === 404;
}

/**
 * Khôi phục phiên từ /auth/me, thực hiện đăng nhập và dọn cache nhạy cảm khi đăng xuất.
 * Backend vẫn là nơi quyết định quyền cuối cùng; hook chỉ điều khiển trải nghiệm phía client.
 */
export function useAuth() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const hasAccessToken = Boolean(sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY));

  const currentUserQuery = useQuery({
    queryKey: QUERY_KEYS.auth.me,
    queryFn: authService.me,
    enabled: hasAccessToken,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (currentUserQuery.data) setUser(currentUserQuery.data);
  }, [currentUserQuery.data, setUser]);

  useEffect(() => {
    if (!currentUserQuery.error || !isSessionRejected(currentUserQuery.error)) return;
    sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    sessionStorage.removeItem('mock_user_session');
    setUser(null);
    queryClient.removeQueries({ queryKey: QUERY_KEYS.auth.me });
  }, [currentUserQuery.error, queryClient, setUser]);

  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: ({ accessToken, user: signedInUser }) => {
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
      setUser(signedInUser);
      queryClient.setQueryData<UserProfile>(QUERY_KEYS.auth.me, signedInUser);

      const params = new URLSearchParams(location.search);
      const returnUrl = getSafeReturnUrl(params.get('returnUrl'));
      navigate(returnUrl ?? getDefaultRouteForRole(signedInUser.role), { replace: true });
    },
  });

  const clearClientSession = useCallback(() => {
    sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    setUser(null);

    // Chỉ xóa dữ liệu có thể chứa thông tin riêng; giữ cache bản đồ công khai.
    queryClient.removeQueries({ queryKey: ['auth'] });
    queryClient.removeQueries({ queryKey: ['reports', 'mine'] });
    queryClient.removeQueries({ queryKey: ['staff'] });
    queryClient.removeQueries({ queryKey: ['admin'] });
  }, [queryClient, setUser]);

  const logout = useCallback(async () => {
    try {
      await (authService as AuthServiceWithLogout).logout?.();
    } finally {
      clearClientSession();
      navigate('/', { replace: true });
    }
  }, [clearClientSession, navigate]);

  const isInitializing = hasAccessToken && !user && currentUserQuery.isPending;
  const isAuthenticated = Boolean(hasAccessToken && user);

  return useMemo(
    () => ({
      user,
      isAuthenticated,
      isInitializing,
      sessionError: currentUserQuery.error,
      refetchSession: currentUserQuery.refetch,
      login: loginMutation.mutateAsync,
      isLoggingIn: loginMutation.isPending,
      loginError: loginMutation.error,
      logout,
      clearClientSession,
    }),
    [
      clearClientSession,
      currentUserQuery.error,
      currentUserQuery.refetch,
      isAuthenticated,
      isInitializing,
      loginMutation.error,
      loginMutation.isPending,
      loginMutation.mutateAsync,
      logout,
      user,
    ],
  );
}
