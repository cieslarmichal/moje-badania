import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { StrictMode } from 'react';
import { AuthContextProvider } from './context/AuthContextProvider.tsx';

import Root from './pages/Root';
import LoginPage from './pages/LoginPage.tsx';
import PrivateRoute from './auth/privateRoute';
import LogoutPage from './pages/LogoutPage.tsx';
import { CookiesProvider } from 'react-cookie';
import HomePage from './pages/HomePage.tsx';
import NewPasswordPage from './pages/NewPasswordPage.tsx';
import VerifyEmailPage from './pages/VerifyEmailPage.tsx';
import AboutPage from './pages/AboutPage.tsx';
import PricingPage from './pages/PricingPage.tsx';
import MyProfilePage from './pages/MyProfilePage.tsx';
import MedicalRecordsPage from './pages/MedicalRecordsPage.tsx';
import MedicalRecordDetailPage from './pages/MedicalRecordDetailPage.tsx';
import ChartsPage from './pages/ChartsPage.tsx';
import { TooltipProvider } from './components/ui/Tooltip.tsx';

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
        path: '/pricing',
        element: <PricingPage />,
      },
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/reset-password',
        element: <NewPasswordPage />,
      },
      {
        path: '/verify-email',
        element: <VerifyEmailPage />,
      },
      {
        path: '/verify-account',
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
        element: <MyProfilePage />,
      },
      {
        path: '/documents',
        element: (
          <PrivateRoute>
            <MedicalRecordsPage />
          </PrivateRoute>
        ),
      },
      {
        path: '/documents/:id',
        element: (
          <PrivateRoute>
            <MedicalRecordDetailPage />
          </PrivateRoute>
        ),
      },
      {
        path: '/charts',
        element: (
          <PrivateRoute>
            <ChartsPage />
          </PrivateRoute>
        ),
      },
    ],
  },
]);

function App() {
  return (
    <StrictMode>
      <CookiesProvider>
        <AuthContextProvider>
          <TooltipProvider>
            <RouterProvider router={router} />
          </TooltipProvider>
        </AuthContextProvider>
      </CookiesProvider>
    </StrictMode>
  );
}

export default App;
