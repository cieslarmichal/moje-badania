import { useEffect, useState, useCallback } from 'react';
import { useCookies } from 'react-cookie';
import { ReactNode } from 'react';
import { AuthContext } from './AuthContext';
import { User } from '../api/types/user';
import { getMyUser } from '../api/queries/getMyUser';
import { logoutUser } from '../api/queries/logout';
import { setTokenRefreshCallback, setAccessTokenGetter } from '../api/apiRequest';

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [cookies, setCookie, removeCookie] = useCookies(['moje-badania-token']);

  const [userData, setUserData] = useState<User | null>(null);
  const [userDataInitialized, setUserDataInitialized] = useState<boolean>(false);
  const [accessToken, setAccessToken] = useState(cookies['moje-badania-token'] || null);

  const refreshUserData = useCallback(async () => {
    if (accessToken) {
      try {
        const user = await getMyUser();
        setUserData(user);
      } catch (error) {
        console.error('Failed to refresh user data:', error);
      }
    }
  }, [accessToken]);

  const clearUserData = useCallback(async () => {
    await logoutUser();

    setUserData(null);
    setAccessToken(null);
    removeCookie('moje-badania-token');
  }, [removeCookie]);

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

  useEffect(() => {
    setTokenRefreshCallback((newToken: string) => {
      updateAccessToken(newToken);
    });

    setAccessTokenGetter(() => accessToken);
  }, [updateAccessToken, accessToken]);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!userData && accessToken) {
        try {
          const user = await getMyUser();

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
        refreshUserData,
        accessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
