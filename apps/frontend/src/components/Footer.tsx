import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-800 text-white py-8 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo i opis */}
          <div className="col-span-1 md:col-span-1">
            <Link
              to="/"
              className="flex items-center gap-3 mb-4"
            >
              <div className="h-8 w-8 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <h2 className="text-xl font-bold">Moje Badania</h2>
            </Link>
            <p className="text-slate-300 text-sm leading-relaxed">
              Platforma do zarządzania wynikami badań medycznych. Miej wszystkie swoje badania w jednym bezpiecznym
              miejscu.
            </p>
          </div>

          {/* Nawigacja */}
          <div className="col-span-1">
            <h3 className="text-lg font-semibold mb-4 text-white">Nawigacja</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-slate-300 hover:text-teal-400 transition-colors"
                >
                  Strona główna
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-slate-300 hover:text-teal-400 transition-colors"
                >
                  O nas
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-slate-300 hover:text-teal-400 transition-colors"
                >
                  Logowanie
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-slate-300 hover:text-teal-400 transition-colors"
                >
                  Polityka prywatności
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontakt */}
          <div className="col-span-1">
            <h3 className="text-lg font-semibold mb-4 text-white">Kontakt</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 text-slate-300">
                <Mail className="h-4 w-4 text-teal-400" />
                <span>kontakt@mojebadania.pl</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <Phone className="h-4 w-4 text-teal-400" />
                <span>+48 123 456 789</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <MapPin className="h-4 w-4 text-teal-400" />
                <span>Warszawa, Polska</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-700 mt-8 pt-6 text-center">
          <div className="flex items-center justify-center gap-2 text-slate-300 text-sm">
            <span>© 2025 Moje Badania. Wszystkie prawa zastrzeżone.</span>
            <Heart className="h-4 w-4 text-teal-400" />
          </div>
        </div>
      </div>
    </footer>
  );
}
