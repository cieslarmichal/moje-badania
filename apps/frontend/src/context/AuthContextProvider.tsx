import { useEffect, useState, useCallback } from 'react';
import { useCookies } from 'react-cookie';
import { ReactNode } from 'react';
import { AuthContext } from './AuthContext';
import { User } from '../api/types/user';
import { getMyUser } from '../api/queries/getMyUser';
import { logoutUser } from '../api/queries/logout';
import { setTokenRefreshCallback } from '../api/apiRequest';

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [cookies, setCookie, removeCookie] = useCookies(['moje-badania-token']);

  const [userData, setUserData] = useState<User | null>(null);

  const [userDataInitialized, setUserDataInitialized] = useState<boolean>(false);

  const clearUserData = async () => {
    await logoutUser();

    setUserData(null);
    setAccessToken(null);
    removeCookie('moje-badania-token');
  };

  const [accessToken, setAccessToken] = useState(cookies['moje-badania-token'] || null);

  const updateAccessToken = useCallback(
    (newAccessToken: string) => {
      setAccessToken(newAccessToken);

      if (newAccessToken) {
        setCookie('moje-badania-token', newAccessToken, {
          expires: new Date(Date.now() + 12 * 60 * 60 * 1000),
          sameSite: 'strict',
          secure: true,
          maxAge: 12 * 60 * 60,
        });
      } else {
        removeCookie('moje-badania-token');
      }
    },
    [setCookie, removeCookie],
  );

  // Skonfiguruj callback do automatycznego odświeżania tokenów
  useEffect(() => {
    setTokenRefreshCallback((newToken: string) => {
      updateAccessToken(newToken);
    });
  }, [updateAccessToken]);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!userData && accessToken) {
        try {
          const user = await getMyUser({ accessToken });

          setUserData(user);
          setUserDataInitialized(true);
        } catch (error) {
          console.error('Failed to fetch user data:', error);
          setUserData(null);
          setUserDataInitialized(true);
        }
      } else {
        setUserDataInitialized(true);
      }
    };

    fetchUserData();
  }, [userData, accessToken]);

  return (
    <AuthContext.Provider
      value={{
        userData,
        userDataInitialized,
        clearUserData,
        accessToken,
        updateAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
