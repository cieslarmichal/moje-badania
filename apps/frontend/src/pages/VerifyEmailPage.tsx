import { useNavigate } from 'react-router-dom';
import { verifyEmail } from '../api/queries/verifyEmail';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function VerifyEmailPage() {
  const queryParams = new URLSearchParams(window.location.search);
  const token = queryParams.get('token');
  const [emailVerified, setEmailVerified] = useState(false);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  async function verifyToken(token: string) {
    try {
      await verifyEmail({ token: token || '' });
      toast.success('Konto zostało aktywowane.');
      setEmailVerified(true);
    } catch (error) {
      console.error('Failed to verify email password', error);
      setError(true);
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

  return (
    <div className="flex justify-between min-h-screen bg-gray-100">
      <div className="flex flex-col items-center w-full md:w-1/2 mt-25">
        <div className="w-full max-w-md">
          <div className="rounded-xl border py-7 px-12 bg-white shadow-lg">
            {emailVerified ? (
              <div className="flex flex-col gap-5">
                <p className="text-lg text-gray-700 font-semibold">Adres e-mail został potwierdzony.</p>
                <button
                  className="mt-4 px-6 py-2 bg-orange-700 text-white rounded-2xl font-medium cursor-pointer"
                  onClick={() => navigate('/login')}
                >
                  Powrót do logowania
                </button>
              </div>
            ) : (
              <>
                {error ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-lg text-gray-700 font-semibold">Link wygasł.</p>
                    <p className="text-lg text-gray-700 font-semibold">Skontaktuj się z administratorem.</p>
                  </div>
                ) : (
                  <p className="text-lg text-gray-700 font-semibold">Weryfikacja adresu e-mail...</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <div className="hidden md:block md:w-1/2 h-full">
        <img
          src="https://lavora.site/produkcja/ccdskills/wp-content/uploads/2025/02/img_3.jpg"
          alt="dołącz do nas"
          className="object-cover w-full h-full"
        />
      </div>
    </div>
  );
}
