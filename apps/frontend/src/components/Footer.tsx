import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaYoutube, FaTiktok } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-black text-white py-10 px-4 sm:px-6 lg:px-10">
      <div className="flex gap-14 mb-5">
        <div className="flex-[1] p-6">
          <Link to="/">
            <img
              src="https://ccdskills.pl/wp-content/uploads/2025/02/CCD-Skills-logo-blk__rgb.png"
              alt="CCD"
              className="h-12 w-auto mb-6"
            />
          </Link>
          <p className="text-sm text-gray-400 font-medium">
            CCD Skills rozwija świadomość obywateli w obronie cywilnej, opartą na pięciu filarach: przetrwaniu,
            pierwszej pomocy, samoobronie, posługiwaniu się bronią i działaniu zgodnie z prawem.
          </p>
          <div className="flex gap-3 mt-6">
            <a
              href="https://facebook.com"
              className="bg-gray-800 rounded-full p-2 hover:bg-gray-700"
            >
              <FaFacebookF className="text-gray-400" />
            </a>
            <a
              href="https://instagram.com"
              className="bg-gray-800 rounded-full p-2 hover:bg-gray-700"
            >
              <FaInstagram className="text-gray-400" />
            </a>
            <a
              href="https://youtube.com"
              className="bg-gray-800 rounded-full p-2 hover:bg-gray-700"
            >
              <FaYoutube className="text-gray-400" />
            </a>
            <a
              href="https://tiktok.com"
              className="bg-gray-800 rounded-full p-2 hover:bg-gray-700"
            >
              <FaTiktok className="text-gray-400" />
            </a>
          </div>
        </div>

        <div className="flex-[2.5] flex flex-col sm:flex-row gap-6 ml-20">
          <div className="text-sm flex-1 p-6">
            <h3 className="font-semibold mb-4 text-gray-400">Firma</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/about"
                  className="hover:underline"
                >
                  O nas
                </Link>
              </li>
              <li>
                <Link
                  to="/trainings"
                  className="hover:underline"
                >
                  Szkolenia
                </Link>
              </li>
            </ul>
          </div>

          <div className="text-sm flex-1 p-6">
            <h3 className="font-semibold mb-4 text-gray-400">Informacje</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/privacy"
                  className="hover:underline"
                >
                  Polityka prywatności
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="hover:underline"
                >
                  Regulamin
                </Link>
              </li>
              <li>
                <Link
                  to="/gdpr"
                  className="hover:underline"
                >
                  RODO
                </Link>
              </li>
            </ul>
          </div>

          <div className="text-sm flex-1 p-6">
            <h3 className="font-semibold mb-4 text-gray-400">Kontakt</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <Mail size={16} />
                <a
                  href="mailto:biuro@ccdskills.pl"
                  className="hover:underline"
                >
                  biuro@ccdskills.pl
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} />
                <a
                  href="tel:+48787829270"
                  className="hover:underline"
                >
                  +48 787 829 270
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={16} />
                Kraków, ul. Balicka 125B
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-10 border-t border-gray-900 text-xs text-gray-400">
        CCD Skills &copy; {new Date().getFullYear()} - Wszystkie prawa zastrzeżone - Produkcja:{' '}
        <span className="text-white">Michał Cieślar</span>
      </div>
    </footer>
  );
}
