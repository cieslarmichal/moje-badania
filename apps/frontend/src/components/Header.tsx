import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from './ui/Button';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { cn } from '../lib/utils';

const navItems = [
  { name: 'Subskrypcja', href: '/pricing' },
  { name: 'O nas', href: '/about' },
];

export default function Header() {
  const { userData, userDataInitialized } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const renderedAuthSection = !userDataInitialized ? (
    <div className="flex items-center gap-2">
      <div className="h-4 w-20 bg-slate-200 animate-pulse rounded"></div>
      <div className="h-8 w-24 bg-slate-200 animate-pulse rounded"></div>
    </div>
  ) : userData ? (
    <div className="flex items-center gap-3">
      <span className="text-sm text-slate-600">Witaj</span>
      <Button
        variant="outline"
        size="sm"
        onClick={() => navigate('/logout')}
        className="text-sm text-gray-700"
      >
        Wyloguj
      </Button>
    </div>
  ) : (
    <div className="flex items-center gap-3">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/login')}
        className="px-4 py-2text-sm text-slate-600"
      >
        Zaloguj się
      </Button>
      <Button
        size="sm"
        onClick={() => navigate('/login?tab=register')}
        className="text-sm px-5 py-2 hover:from-teal-700 hover:to-emerald-600
             transition-all duration-300 transform hover:scale-105 font-semibold text-white rounded-md"
      >
        Zarejestruj się
      </Button>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 border-b border-slate-200 shadow-sm transition-shadow duration-300">
      <div className="px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-3 group"
          >
            <div className="h-9 w-9 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-lg flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">Moje Badania</h1>
          </Link>

          <div className="flex items-center gap-4 sm:gap-6">
            <nav className="hidden md:flex items-center gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    'relative px-4 py-2 text-sm font-medium text-slate-600 hover:text-teal-700 rounded-md transition-colors',
                    location.pathname === item.href && 'text-teal-700 bg-teal-50',
                  )}
                >
                  {item.name}
                  {location.pathname === item.href && (
                    <span className="absolute left-0 bottom-0 h-[2px] w-full bg-teal-600 rounded-full"></span>
                  )}
                </Link>
              ))}
            </nav>

            {renderedAuthSection}
          </div>
        </div>
      </div>
    </header>
  );
}
