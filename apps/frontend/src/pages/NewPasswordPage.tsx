import { Link } from 'react-router-dom';
import NewPasswordForm from '../components/NewPasswordForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { ArrowLeft, Shield } from 'lucide-react';

export default function NewPasswordPage() {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Form */}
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

          {/* Form Card */}
          <Card className="shadow-soft border-gray-200">
            <CardHeader className="text-center">
              <CardTitle className="text-xl font-semibold text-gray-900">Ustaw nowe hasło</CardTitle>
              <CardDescription className="text-gray-600">Wprowadź nowe hasło dla swojego konta</CardDescription>
            </CardHeader>
            <CardContent>
              <NewPasswordForm />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right side - Decorative */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-teal-50 to-emerald-100 items-center justify-center p-8">
        <div className="max-w-lg text-center">
          <div className="mb-8">
            <div className="mx-auto h-24 w-24 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-2xl flex items-center justify-center mb-6">
              <Shield className="h-12 w-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Bezpieczeństwo przede wszystkim</h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              Twoje nowe hasło będzie szyfrowane przy użyciu najnowszych standardów bezpieczeństwa.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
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
