import { useNavigate, Link } from 'react-router-dom';
import { verifyEmail } from '../api/queries/verifyEmail';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ArrowLeft, CheckCircle, XCircle, Loader } from 'lucide-react';

export default function VerifyEmailPage() {
  const queryParams = new URLSearchParams(window.location.search);
  const token = queryParams.get('token');
  const [emailVerified, setEmailVerified] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  async function verifyToken(token: string) {
    try {
      await verifyEmail({ token: token || '' });
      toast.success('Konto zostało aktywowane.');
      setEmailVerified(true);
    } catch (error) {
      console.error('Failed to verify email', error);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!token) {
      toast.error('Brak tokenu w linku.');
      navigate('/login');
      return;
    }
    verifyToken(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getContent = () => {
    if (loading) {
      return {
        icon: <Loader className="h-12 w-12 text-teal-600 animate-spin" />,
        title: 'Weryfikacja konta...',
        description: 'Proszę czekać, weryfikujemy Twoje konto.',
        content: null,
      };
    }

    if (emailVerified) {
      return {
        icon: <CheckCircle className="h-12 w-12 text-green-600" />,
        title: 'Konto zostało aktywowane!',
        description: 'Twój adres e-mail został pomyślnie zweryfikowany.',
        content: (
          <Button
            onClick={() => navigate('/login')}
            className="w-full bg-teal-600 hover:bg-teal-700"
          >
            Przejdź do logowania
          </Button>
        ),
      };
    }

    if (error) {
      return {
        icon: <XCircle className="h-12 w-12 text-red-600" />,
        title: 'Błąd weryfikacji',
        description: 'Link weryfikacyjny wygasł lub jest niepoprawny.',
        content: (
          <div className="space-y-3">
            <p className="text-sm text-gray-600 text-center">
              Skontaktuj się z administratorem lub spróbuj zarejestrować się ponownie.
            </p>
            <Button
              onClick={() => navigate('/register')}
              className="w-full bg-teal-600 hover:bg-teal-700"
            >
              Spróbuj ponownie
            </Button>
          </div>
        ),
      };
    }

    return { icon: null, title: '', description: '', content: null };
  };

  const { icon, title, description, content } = getContent();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Main content */}
      <div className="relative overflow-hidden">
        <div className="bg-gradient-to-br from-teal-50 to-emerald-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
            <div className="max-w-md mx-auto">
              {/* Back to home link */}
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-teal-600 transition-colors mb-8"
              >
                <ArrowLeft className="h-4 w-4" />
                Powrót do strony głównej
              </Link>

              {/* Logo */}
              <div className="text-center mb-8">
                <Link
                  to="/"
                  className="inline-flex items-center gap-3"
                >
                  <div className="h-10 w-10 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-xl flex items-center justify-center">
                    <span className="text-white font-bold text-xl">M</span>
                  </div>
                  <h1 className="text-2xl font-bold text-slate-900">Moje Badania</h1>
                </Link>
              </div>

              {/* Content Card */}
              <Card className="shadow-lg border-slate-200 bg-white">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4">{icon}</div>
                  <CardTitle className="text-xl font-semibold text-slate-900">{title}</CardTitle>
                  <CardDescription className="text-slate-600">{description}</CardDescription>
                </CardHeader>
                {content && <CardContent>{content}</CardContent>}
              </Card>

              {/* Benefits section */}
              <div className="mt-8 bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-4 text-center">Co zyskujesz po weryfikacji:</h3>
                <ul className="text-sm text-slate-600 space-y-3">
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                    Pełny dostęp do platformy
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                    Bezpieczne przechowywanie danych
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                    Powiadomienia o ważnych zmianach
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                    Możliwość resetowania hasła
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
