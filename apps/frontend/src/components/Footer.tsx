import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Heart, Facebook, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer
      className="bg-slate-800 text-white py-14 mt-auto"
      aria-label="Footer"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="col-span-1">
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
              Platforma do zarządzania wynikami badań medycznych. Przechowuj wszystkie swoje badania w jednym
              bezpiecznym miejscu.
            </p>
          </div>

          <div className="col-span-1">
            <h3 className="text-lg font-semibold mb-4 text-white">Informacje</h3>
            <ul className="space-y-2 text-sm">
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
                  to="/subscriptions"
                  className="text-slate-300 hover:text-teal-400 transition-colors"
                >
                  Subskrypcje
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-1">
            <h3 className="text-lg font-semibold mb-4 text-white">Dokumenty prawne</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/privacy"
                  className="text-slate-300 hover:text-teal-400 transition-colors"
                >
                  Polityka prywatności
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-slate-300 hover:text-teal-400 transition-colors"
                >
                  Regulamin
                </Link>
              </li>
              <li>
                <Link
                  to="/rodo"
                  className="text-slate-300 hover:text-teal-400 transition-colors"
                >
                  RODO
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-1">
            <h3 className="text-lg font-semibold mb-4 text-white">Kontakt</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 text-slate-300">
                <Mail className="h-4 w-4 text-teal-400" />
                <a
                  href="mailto:kontakt@mojebadania.com"
                  className="hover:text-teal-400 transition-colors"
                >
                  kontakt@mojebadania.com
                </a>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <Phone className="h-4 w-4 text-teal-400" />
                <a
                  href="tel:+48795252322"
                  className="hover:text-teal-400 transition-colors"
                >
                  +48 795 252 322
                </a>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <MapPin className="h-4 w-4 text-teal-400" />
                <a
                  href="https://maps.google.com/?q=Kraków, Polska"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-teal-400 transition-colors"
                >
                  Kraków, Polska
                </a>
              </div>
              <div className="flex items-center gap-4 pt-3">
                <a
                  href="https://facebook.com/mojebadania"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="text-slate-300 hover:text-teal-400 transition-colors"
                >
                  <Facebook className="h-5 w-5" />
                </a>
                <a
                  href="https://instagram.com/mojebadania"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="text-slate-300 hover:text-teal-400 transition-colors"
                >
                  <Instagram className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-700 mt-10 pt-6 text-center">
          <div className="flex items-center justify-center gap-2 text-slate-300 text-sm">
            <span>© 2025 Moje Badania. Wszystkie prawa zastrzeżone.</span>
            <Heart className="h-4 w-4 text-teal-400" />
          </div>
        </div>
      </div>
    </footer>
  );
}
