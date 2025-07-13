import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';
import ResetPasswordForm from '../components/ResetPasswordForm';
import { toast } from 'sonner';

export default function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'reset-password'>(
    tab === 'register' ? 'register' : tab === 'reset-password' ? 'reset-password' : 'login',
  );

  const [resetPasswordSent, setResetPasswordSent] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    if (tab === 'register') {
      setActiveTab('register');
    } else if (tab === 'reset-password') {
      setActiveTab('reset-password');
    } else {
      setActiveTab('login');
    }

    setIsRegistered(false);
  }, [tab]);

  const handleTabChange = (newTab: 'login' | 'register' | 'reset-password') => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab });

    if (newTab !== 'reset-password') {
      setResetPasswordSent(false);
    }
  };

  const handleRegistrationSuccess = () => {
    toast.success('Konto zostało stworzone.');

    setIsRegistered(true);
  };

  return (
    <div className="flex justify-between min-h-screen bg-gray-100">
      <div className="flex flex-col items-center w-full md:w-1/2">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-6 mt-4">
            <button
              className={`px-6 py-3 text-lg font-medium cursor-pointer ${
                activeTab === 'login' ? 'text-orange-700 border-b-2 border-orange-700' : 'text-gray-500'
              }`}
              onClick={() => handleTabChange('login')}
            >
              Zaloguj się
            </button>
            <button
              className={`px-6 py-3 text-lg font-medium cursor-pointer ${
                activeTab === 'register' ? 'text-orange-700 border-b-2 border-orange-700' : 'text-gray-500'
              }`}
              onClick={() => handleTabChange('register')}
            >
              Zarejestruj się
            </button>
          </div>

          <div className="rounded-xl border py-7 px-12 bg-white shadow-lg">
            {activeTab === 'login' && <LoginForm />}
            {activeTab === 'register' &&
              (isRegistered ? (
                <div className="flex flex-col gap-5">
                  <p className="text-lg text-gray-700 font-semibold">Wysłaliśmy wiadomość email.</p>
                  <p className="text-lg text-gray-700 font-semibold">
                    Znajdziesz w niej link, który pozwoli Ci aktywować konto
                  </p>
                  <button
                    className="mt-4 px-6 py-3 bg-orange-700 text-white rounded-2xl cursor-pointer font-medium"
                    onClick={() => handleTabChange('login')}
                  >
                    Przejdź do logowania
                  </button>
                </div>
              ) : (
                <RegisterForm onSuccess={handleRegistrationSuccess} />
              ))}
            {activeTab === 'reset-password' &&
              (resetPasswordSent ? (
                <div className="flex flex-col gap-5">
                  <p className="text-lg text-gray-700 font-semibold">
                    Jeśli istnieje konto przypisane do tego adresu, otrzymasz wiadomość email.
                  </p>
                  <p className="text-lg text-gray-700 font-semibold">
                    Znajdziesz w niej link, który pozwoli Ci ustawić nowe hasło.
                  </p>
                  <button
                    className="mt-4 px-6 py-3 bg-orange-700 text-white rounded-2xl cursor-pointer font-medium"
                    onClick={() => handleTabChange('login')}
                  >
                    Powrót do logowania
                  </button>
                </div>
              ) : (
                <ResetPasswordForm onSuccess={() => setResetPasswordSent(true)} />
              ))}
          </div>
        </div>
      </div>
      <div className="hidden md:block md:w-2/3 h-full">
        <img
          src="https://lavora.site/produkcja/ccdskills/wp-content/uploads/2025/02/img_3.jpg"
          alt="dołącz do nas"
          className="object-cover w-full h-full"
        />
      </div>
    </div>
  );
}
