import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { StrictMode } from 'react';
import { AuthContextProvider } from './context/AuthContextProvider.tsx';

import { detailsLoader } from './pages/detailsLoader.ts';
import DetailsPage from './pages/DetailsPage.tsx';
import Root from './pages/Root';
import SearchPage from './pages/SearchPage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import PrivateRoute from './auth/privateRoute';
import LogoutPage from './pages/LogoutPage.tsx';
import { CookiesProvider } from 'react-cookie';
import HomePage from './pages/HomePage.tsx';
import NewPasswordPage from './pages/NewPasswordPage.tsx';
import VerifyEmailPage from './pages/VerifyEmailPage.tsx';
import AboutPage from './pages/AboutPage.tsx';
import StudentPage from './pages/StudentPage.tsx';
import CompanyPage from './pages/CompanyPage.tsx';
import CompanyTrainingsPage from './pages/CompanyTrainingsPage.tsx';
import CompanyTrainingPage from './pages/CompanyTrainingPage.tsx';
import { companyTrainingLoader } from './pages/companyTrainingLoader.ts';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Root />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: '/about',
        element: <AboutPage />,
      },
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/new-password',
        element: <NewPasswordPage />,
      },
      {
        path: '/verify-email',
        element: <VerifyEmailPage />,
      },
      {
        path: '/logout',
        element: (
          <PrivateRoute>
            <LogoutPage />
          </PrivateRoute>
        ),
      },
      {
        path: '/my-profile',
        element: <StudentPage />,
      },
    ],
  },
]);

function App() {
  return (
    <StrictMode>
      <CookiesProvider>
        <AuthContextProvider>
          <RouterProvider router={router} />
        </AuthContextProvider>
      </CookiesProvider>
    </StrictMode>
  );
}

export default App;
