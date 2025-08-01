import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';
import ResetPasswordForm from '../components/ResetPasswordForm';
import { toast } from 'sonner';
import { Button } from '../components/ui/Button';
import { ArrowLeft, Heart } from 'lucide-react';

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

  const getTabContent = () => {
    if (activeTab === 'login') {
      return {
        title: 'Zaloguj się',
        description: 'Wprowadź swoje dane, aby uzyskać dostęp do konta',
        content: <LoginForm />,
      };
    }

    if (activeTab === 'register') {
      if (isRegistered) {
        return {
          title: 'Sprawdź swoją skrzynkę email',
          description: 'Wysłaliśmy link aktywacyjny na Twój adres email',
          content: (
            <div className="text-center space-y-4">
              <div className="mx-auto h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center">
                <Heart className="h-6 w-6 text-teal-600" />
              </div>
              <p className="text-gray-600">
                Kliknij link w wiadomości email, aby aktywować swoje konto i rozpocząć korzystanie z platformy.
              </p>
              <Button
                onClick={() => handleTabChange('login')}
                className="w-full bg-teal-600 hover:bg-teal-700"
              >
                Przejdź do logowania
              </Button>
            </div>
          ),
        };
      }
      return {
        title: 'Utwórz konto',
        description: 'Dołącz do nas i zacznij zarządzać swoimi badaniami',
        content: <RegisterForm onSuccess={handleRegistrationSuccess} />,
      };
    }

    if (activeTab === 'reset-password') {
      if (resetPasswordSent) {
        return {
          title: 'Sprawdź swoją skrzynkę email',
          description: 'Jeśli konto istnieje, otrzymasz link do resetowania hasła',
          content: (
            <div className="text-center space-y-4">
              <div className="mx-auto h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center">
                <Heart className="h-6 w-6 text-teal-600" />
              </div>
              <p className="text-gray-600">Kliknij link w wiadomości email, aby ustawić nowe hasło.</p>
              <Button
                onClick={() => handleTabChange('login')}
                className="w-full bg-teal-600 hover:bg-teal-700"
              >
                Powrót do logowania
              </Button>
            </div>
          ),
        };
      }
      return {
        title: 'Resetuj hasło',
        description: 'Wprowadź swój adres email, aby otrzymać link do resetowania hasła',
        content: <ResetPasswordForm onSuccess={() => setResetPasswordSent(true)} />,
      };
    }

    return { title: '', description: '', content: null };
  };

  const { title, description, content } = getTabContent();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-8">
        <div className="w-full max-w-lg space-y-8">
          {/* Back to home link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-teal-600 transition-all duration-200 font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Powrót do strony głównej
          </Link>

          {/* Logo and Header */}
          <div className="text-center space-y-6">
            <Link
              to="/"
              className="inline-flex items-center gap-4 group"
            >
              <div className="h-12 w-12 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
                <span className="text-white font-bold text-2xl">M</span>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                Moje Badania
              </h1>
            </Link>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-slate-900">{title || 'Witaj ponownie'}</h2>
              <p className="text-slate-600 leading-relaxed">{description || 'Zaloguj się do swojego konta'}</p>
            </div>
          </div>

          {/* Tab Navigation */}
          {!isRegistered && !resetPasswordSent && (
            <div className="flex justify-center">
              <div className="bg-slate-100/80 backdrop-blur-sm p-1.5 rounded-2xl border border-slate-200/50 shadow-sm">
                <button
                  className={`px-6 py-3 text-sm font-semibold rounded-xl transition-all duration-300 ${
                    activeTab === 'login' 
                      ? 'bg-white text-teal-600 shadow-lg shadow-teal-500/10 scale-105' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                  onClick={() => handleTabChange('login')}
                >
                  Zaloguj się
                </button>
                <button
                  className={`px-6 py-3 text-sm font-semibold rounded-xl transition-all duration-300 ${
                    activeTab === 'register' 
                      ? 'bg-white text-teal-600 shadow-lg shadow-teal-500/10 scale-105' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                  onClick={() => handleTabChange('register')}
                >
                  Zarejestruj się
                </button>
              </div>
            </div>
          )}

          {/* Form Container */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/50 shadow-xl shadow-slate-900/5 p-8">
            {content}

            {/* Reset password link for login tab */}
            {activeTab === 'login' && (
              <div className="mt-6 text-center">
                <button
                  onClick={() => handleTabChange('reset-password')}
                  className="text-sm text-teal-600 hover:text-teal-700 font-medium hover:underline transition-all duration-200"
                >
                  Zapomniałeś hasła?
                </button>
              </div>
            )}
          </div>

          {/* Additional info */}
          <div className="text-center">
            <p className="text-xs text-slate-500">
              Korzystając z platformy akceptujesz nasze{' '}
              <Link to="/privacy" className="text-teal-600 hover:text-teal-700 underline">
                warunki użytkowania
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-teal-50 to-emerald-100 items-center justify-center p-8">
        <div className="max-w-lg text-center">
          <div className="mb-8">
            <div className="mx-auto h-24 w-24 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-2xl flex items-center justify-center mb-6">
              <Heart className="h-12 w-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Zarządzaj swoim zdrowiem</h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              Przechowuj, organizuj i analizuj swoje wyniki badań medycznych w jednym bezpiecznym miejscu.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm text-left">
              <h3 className="font-semibold text-gray-900 mb-2">📊 Śledzenie trendów</h3>
              <p className="text-sm text-gray-600">Zobacz jak zmieniają się Twoje parametry w czasie</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm text-left">
              <h3 className="font-semibold text-gray-900 mb-2">🔒 Bezpieczeństwo</h3>
              <p className="text-sm text-gray-600">Twoje dane są szyfrowane i bezpieczne</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm text-left">
              <h3 className="font-semibold text-gray-900 mb-2">👨‍⚕️ Udostępnianie</h3>
              <p className="text-sm text-gray-600">Łatwo dziel wyniki ze swoim lekarzem</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
