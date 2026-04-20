// src/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Tokens } from '@/types';
import { deleteTokens, setTokens } from '@/services/axios';
import { clearAuthCookie, setAuthCookie } from '@/utils/cookies';
import { isTokenValid } from '@/utils/tokenValidation';

interface AuthState {
  user: User | null;
  avatarUrl?: string | null;
  tokens: Tokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;
  isSwitching: boolean;
  setAuth: (user: User, tokens: Tokens) => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<User>;
  updateToken: (tokens: Partial<Tokens>) => Promise<Tokens>;
  updateUserLoanStatus: (loanStatus: boolean) => Promise<User>;
  updateUserAvatar: (avatarUrl: string) => void;
  clearAuth: () => void;
  loadAuth: () => Promise<void>;
  setHasHydrated: (state: boolean) => void;
  setIsSwitching: (state: boolean) => void;
  validateAndClearExpiredAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: false,
      avatarUrl: null,
      isSwitching: false,

      setHasHydrated: (state) => set({ hasHydrated: state }),
      setIsSwitching: (state) => set({ isSwitching: state }),

      validateAndClearExpiredAuth: () => {
        const { tokens, clearAuth } = get();

        if (tokens?.accessToken && !isTokenValid(tokens.accessToken)) {
          console.warn('Token expired, clearing auth...');
          clearAuth();
          return;
        }
      },

      setAuth: async (user, tokens) => {
        try {
          set({ isLoading: true });

          if (!isTokenValid(tokens.accessToken)) {
            throw new Error('Cannot set auth with expired token');
          }

          // ✅ Corrected: Only pass accessToken
          await setTokens(tokens.accessToken);
          setAuthCookie(tokens.accessToken);

          set({ user, tokens, isAuthenticated: true, isLoading: false });
        } catch (error) {
          console.error('Failed to set authentication:', error);
          set({ isLoading: false });
        }
      },

      updateUser: async (userData) => {
        const currentUser = get().user;
        if (!currentUser) throw new Error('No user to update');
        const updatedUser = { ...currentUser, ...userData };
        set({ user: updatedUser });
        return updatedUser;
      },

      updateToken: async (tokens) => {
        const currentTokens = get().tokens;

        if (!currentTokens) {
          const newTokens: Tokens = {
            accessToken: tokens.accessToken!,
            refreshToken: tokens.refreshToken!,
          };

          if (!isTokenValid(newTokens.accessToken)) {
            throw new Error('Cannot update with expired token');
          }

          // ✅ Corrected: Only pass accessToken
          await setTokens(newTokens.accessToken);
          setAuthCookie(newTokens.accessToken);

          set({ tokens: newTokens });
          return newTokens;
        }

        const updatedTokens: Tokens = {
          accessToken: tokens.accessToken ?? currentTokens.accessToken,
          refreshToken: tokens.refreshToken ?? currentTokens.refreshToken,
        };

        if (!isTokenValid(updatedTokens.accessToken)) {
          throw new Error('Cannot update with expired token');
        }

        // ✅ Corrected: Only pass accessToken
        await setTokens(updatedTokens.accessToken);
        setAuthCookie(updatedTokens.accessToken);

        set({ tokens: updatedTokens });
        return updatedTokens;
      },

      updateUserLoanStatus: async (loanStatus) => {
        const currentUser = get().user;
        if (!currentUser) throw new Error('No user to update');
        const updatedUser = { ...currentUser, hasBacsLoan: loanStatus };
        set({ user: updatedUser });
        return updatedUser;
      },

      clearAuth: async () => {
        try {
          set({ isLoading: true });

          // ✅ Clear all auth data
          clearAuthCookie(); // Clear cookie
          deleteTokens(); // Clear axios instance tokens

          // Clear Zustand state
          set({
            user: null,
            tokens: null,
            isAuthenticated: false,
            isLoading: false,
            avatarUrl: null,
          });

          // ✅ Corrected: Clear the correct localStorage key
          localStorage.removeItem('user');
          localStorage.removeItem('courtmate-auth-store'); // ← Match persist name

        } catch (error) {
          console.error('Failed to clear authentication:', error);
          set({ isLoading: false });
        }
      },

      updateUserAvatar: (avatarUrl: string) => {
        const currentUser = get().user;
        if (!currentUser) return;
        set({ avatarUrl });
      },

      loadAuth: async () => {
        try {
          set({ isLoading: true });
          const userData = localStorage.getItem('user');
          const tokens = localStorage.getItem('tokens');
          if (!userData && !tokens) {
            set({ isLoading: false });
            return;
          }
          const user = JSON.parse(userData!) as User;
          const token = JSON.parse(tokens!) as Tokens;
          set({ user, tokens: token, isAuthenticated: true, isLoading: false });
        } catch (error) {
          console.error('Failed to load authentication:', error);
          set({ isLoading: false });
        }
      },
    }),
    {
      // ✅ Corrected: Match axios.ts storage key
      name: 'courtmate-auth-store', // ← Previously 'organization-auth-store'
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        avatarUrl: state.avatarUrl,
        tokens: state.tokens,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);