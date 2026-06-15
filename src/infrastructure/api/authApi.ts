import type { User } from '../../core/entities/User';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'nutrisync_access_token',
  REFRESH_TOKEN: 'nutrisync_refresh_token',
  USER: 'nutrisync_user',
};

// Simulación de usuarios en localStorage (esto luego se reemplaza por backend)
const getMockUsers = (): User[] => {
  const stored = localStorage.getItem('nutrisync_users');
  if (stored) return JSON.parse(stored);
  const defaultUsers: User[] = [
    {
      id: '1',
      email: 'nutriologo@nutrisync.com',
      name: 'Nutriólogo Demo',
      role: 'nutritionist',
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      email: 'paciente@example.com',
      name: 'Paciente Demo',
      role: 'patient',
      nutritionistId: '1',
      createdAt: new Date().toISOString(),
    },
  ];
  localStorage.setItem('nutrisync_users', JSON.stringify(defaultUsers));
  return defaultUsers;
};

export const authApi = {
  login: async (
    email: string,
    password: string
  ): Promise<{ user: User; accessToken: string; refreshToken: string }> => {
    // Simulación de verificación (en real sería POST a /auth/login)
    const users = getMockUsers();
    const user = users.find((u) => u.email === email);
    if (!user || password !== '1234567A') {
      // contraseña fija para demo
      throw new Error('Credenciales inválidas');
    }
    // Generar tokens simulados (JWT fake)
    const accessToken = `fake-access-token-${user.id}-${Date.now()}`;
    const refreshToken = `fake-refresh-token-${user.id}-${Date.now()}`;
    // Almacenar en localStorage
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    return { user, accessToken, refreshToken };
  },

  logout: async (): Promise<void> => {
    // En un backend real, aquí se revocaría el refresh token
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
  },

  refreshToken: async (refreshToken: string): Promise<{ accessToken: string }> => {
    // Simulación: si el refresh token existe en localStorage, genera nuevo access token
    const storedRefresh = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    if (storedRefresh !== refreshToken) throw new Error('Invalid refresh token');
    const user = authApi.getCurrentUser();
    if (!user) throw new Error('No user');
    const newAccessToken = `fake-access-token-${user.id}-${Date.now()}`;
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, newAccessToken);
    return { accessToken: newAccessToken };
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem(STORAGE_KEYS.USER);
    return userStr ? JSON.parse(userStr) : null;
  },

  getAccessToken: (): string | null => localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
};
