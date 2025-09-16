import { Link } from 'react-router-dom';
import NewPasswordForm from '../components/NewPasswordForm';
import { ArrowLeft, Shield } from 'lucide-react';

export default function NewPasswordPage() {
  return (
    <div className="min-h-[calc(100vh-72px)] bg-gradient-to-br from-slate-50 to-white flex">
      {/* Left side - Form */}
      <div className="flex-1 flex flex-col p-4 lg:p-6">
        <div className="w-full max-w-lg mx-auto space-y-4">
          {/* Back to home link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-teal-600 transition-all duration-200 font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Powrót do strony głównej
          </Link>

          {/* Logo and Header */}
          <div className="text-center space-y-3 mt-6">
            <div className="space-y-1">
              <h2 className="text-3xl font-bold text-slate-900">Ustaw nowe hasło</h2>
              <p className="text-slate-600 leading-relaxed">Wprowadź nowe hasło dla swojego konta</p>
            </div>
          </div>

          {/* Form Container */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200/50 shadow-xl shadow-slate-900/5 p-5">
            <NewPasswordForm />
          </div>

          {/* Additional info */}
          <div className="text-center">
            <p className="text-xs text-slate-500">
              Korzystając z platformy akceptujesz nasze{' '}
              <Link
                to="/privacy"
                className="text-teal-600 hover:text-teal-700 underline"
              >
                warunki użytkowania
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Decorative */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-teal-50 via-emerald-50 to-teal-100 flex-col p-6">
        <div className="max-w-lg mx-auto text-center mt-16">
          <div className="mb-5">
            <div className="mx-auto h-20 w-20 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-2xl flex items-center justify-center mb-3 shadow-lg">
              <Shield className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Bezpieczeństwo przede wszystkim</h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              Twoje nowe hasło będzie szyfrowane przy użyciu najnowszych standardów bezpieczeństwa.
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-white/50">
            <h3 className="font-semibold text-gray-900 mb-4">Wskazówki dotyczące hasła:</h3>
            <ul className="text-sm text-gray-600 space-y-2 text-left">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                Minimum 8 znaków
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                Zawiera wielkie i małe litery
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                Zawiera cyfry
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                Zawiera znaki specjalne
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
