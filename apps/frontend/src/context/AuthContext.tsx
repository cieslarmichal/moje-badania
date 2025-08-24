import { createContext } from 'react';
import { User } from '../api/types/user';

export type AuthContextType = {
  userData: User | null;
  userDataInitialized: boolean;
  clearUserData: () => Promise<void>;
  accessToken: string | null;
  updateAccessToken: (newAccessToken: string) => void;
};

export const AuthContext = createContext<AuthContextType>({
  userData: null,
  userDataInitialized: false,
  clearUserData: async () => {},
  accessToken: null,
  updateAccessToken: () => {},
});
