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
    <div className="min-h-screen bg-background flex">
      {/* Left side - Content */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-6">
          {/* Back to home link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-teal-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Powrót do strony głównej
          </Link>

          {/* Logo */}
          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-3"
            >
              <div className="h-10 w-10 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">M</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Moje Badania</h1>
            </Link>
          </div>

          {/* Content Card */}
          <Card className="shadow-soft border-gray-200">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4">{icon}</div>
              <CardTitle className="text-xl font-semibold text-gray-900">{title}</CardTitle>
              <CardDescription className="text-gray-600">{description}</CardDescription>
            </CardHeader>
            {content && <CardContent>{content}</CardContent>}
          </Card>
        </div>
      </div>

      {/* Right side - Decorative */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-teal-50 to-emerald-100 items-center justify-center p-8">
        <div className="max-w-lg text-center">
          <div className="mb-8">
            <div className="mx-auto h-24 w-24 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-2xl flex items-center justify-center mb-6">
              <CheckCircle className="h-12 w-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Bezpieczne konto</h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              Weryfikacja email to ważny krok w zabezpieczeniu Twojego konta i danych medycznych.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-4">Co zyskujesz po weryfikacji:</h3>
            <ul className="text-sm text-gray-600 space-y-2 text-left">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                Pełny dostęp do platformy
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                Bezpieczne przechowywanie danych
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                Powiadomienia o ważnych zmianach
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                Możliwość resetowania hasła
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
