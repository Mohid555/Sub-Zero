import { useAppData } from './AppDataContext.jsx';

export function useAuth() {
  const { currentUser, login, register, logout, saveProfile } = useAppData();
  return {
    user: currentUser,
    isAuthenticated: Boolean(currentUser),
    login,
    register,
    logout,
    saveProfile
  };
}
