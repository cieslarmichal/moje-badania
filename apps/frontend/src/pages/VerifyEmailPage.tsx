import { useNavigate, Link } from 'react-router-dom';
import { verifyEmail } from '../api/queries/verifyEmail';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ArrowLeft, XCircle, Loader, Mail } from 'lucide-react';
import { resendVerificationEmail } from '../api/queries/resendVerificationEmail';
import EmailConfirmationStep from '../components/EmailConfirmationStep';

export default function VerifyEmailPage() {
  const queryParams = new URLSearchParams(window.location.search);
  const token = queryParams.get('token');
  const [emailVerified, setEmailVerified] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showResendForm, setShowResendForm] = useState(false);
  const [resendEmail, setResendEmail] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [emailResent, setEmailResent] = useState(false);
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

  async function handleResendVerificationEmail() {
    setResendLoading(true);
    try {
      await resendVerificationEmail({ email: resendEmail });

      setShowResendForm(false);
      setResendEmail('');
      setEmailResent(true);
      return;
    } catch (error) {
      console.error('Failed to resend verification email', error);
      toast.error('Wystąpił błąd podczas wysyłania emaila. Spróbuj ponownie.');
    } finally {
      setResendLoading(false);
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
  }, [token]);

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
        icon: null,
        title: '',
        description: '',
        content: (
          <EmailConfirmationStep
            title="Konto zostało aktywowane!"
            description="Twój adres e-mail został pomyślnie zweryfikowany."
            message="Możesz teraz zalogować się i zacząć korzystać z platformy."
            buttonText="Przejdź do logowania"
            onButtonClick={() => navigate('/login')}
          />
        ),
      };
    }

    if (emailResent) {
      return {
        icon: null,
        title: '',
        description: '',
        content: (
          <EmailConfirmationStep
            title="Link weryfikacyjny został wysłany"
            description="Sprawdź swoją skrzynkę e-mail"
            message="Kliknij link w wiadomości email, aby aktywować swoje konto i rozpocząć korzystanie z platformy."
            buttonText="Przejdź do logowania"
            onButtonClick={() => navigate('/login')}
          />
        ),
      };
    }

    if (error) {
      return {
        icon: <XCircle className="h-12 w-12 text-red-600" />,
        title: 'Błąd weryfikacji',
        description: 'Link weryfikacyjny wygasł lub jest niepoprawny.',
        content: (
          <div className="space-y-4">
            {!showResendForm ? (
              <>
                <Button
                  onClick={() => setShowResendForm(true)}
                  className="w-full bg-teal-600 hover:bg-teal-700"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Wyślij nowy link weryfikacyjny
                </Button>
              </>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="resend-email"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Adres e-mail
                  </label>
                  <input
                    id="resend-email"
                    type="email"
                    placeholder="nazwa@domena.pl"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    disabled={resendLoading}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={handleResendVerificationEmail}
                    disabled={resendLoading || !resendEmail.includes('@')}
                    className="w-full bg-teal-600 hover:bg-teal-700"
                  >
                    {resendLoading ? (
                      <>
                        <Loader className="h-4 w-4 mr-2 animate-spin" />
                        Wysyłanie...
                      </>
                    ) : (
                      'Wyślij link weryfikacyjny'
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ),
      };
    }

    return { icon: null, title: '', description: '', content: null };
  };

  const { icon, title, description, content } = getContent();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-teal-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Powrót do strony głównej
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-md mx-auto">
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

          <Card className="shadow-lg border-slate-200 bg-white">
            {(icon || title || description) && (
              <CardHeader className="text-center">
                {icon && <div className="mx-auto mb-4">{icon}</div>}
                {title && <CardTitle className="text-xl font-semibold text-slate-900">{title}</CardTitle>}
                {description && <CardDescription className="text-slate-600">{description}</CardDescription>}
              </CardHeader>
            )}
            {content && <CardContent>{content}</CardContent>}
          </Card>
        </div>
      </div>
    </div>
  );
}
