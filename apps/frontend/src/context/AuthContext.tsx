import { createContext } from 'react';
import { User } from '../api/types/user';

export type AuthContextType = {
  userData: User | null;
  userDataInitialized: boolean;
  clearUserData: () => void;
  accessToken: string | null;
  refreshToken: string | null;
  updateAccessToken: (newAccessToken: string) => void;
  updateRefreshToken: (newRefreshToken: string) => void;
};

export const AuthContext = createContext<AuthContextType>({
  userData: null,
  userDataInitialized: false,
  clearUserData: () => {},
  accessToken: null,
  refreshToken: null,
  updateAccessToken: () => {},
  updateRefreshToken: () => {},
});
