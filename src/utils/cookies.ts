export const setAuthCookie = (token: string) => {
  if (typeof document === 'undefined') return;
  const maxAge = 60 * 60 * 24 * 7; // 7 days
  document.cookie = `token=${token}; path=/; max-age=${maxAge}; SameSite=Lax`;
};

export const clearAuthCookie = () => {
  if (typeof document === 'undefined') return;
  document.cookie = 'token=; path=/; max-age=0';
};