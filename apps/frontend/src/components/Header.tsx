import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from './ui/Button';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { cn } from '../lib/utils';

const navItems = [
  { name: 'Badania', href: '/badania' },
  { name: 'O nas', href: '/about' },
];

export default function Header() {
  const { userData, userDataInitialized } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const linkClasses = 'hover:text-teal-600 transition-colors duration-200 text-slate-600 hover:text-teal-700';

  const renderedAuthSection = !userDataInitialized ? (
    <div className="flex items-center gap-2">
      <div className="h-4 w-20 bg-slate-200 animate-pulse rounded"></div>
      <div className="h-8 w-24 bg-slate-200 animate-pulse rounded"></div>
    </div>
  ) : userData ? (
    <div className="flex items-center gap-3">
      <span className="text-sm text-slate-600">
        Witaj, <span className="font-medium text-slate-800">{userData.firstName}</span>
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={() => navigate('/logout')}
        className="text-sm"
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
        className="text-sm"
      >
        Zaloguj się
      </Button>
      <Button
        size="sm"
        onClick={() => navigate('/register')}
        className="text-sm bg-teal-600 hover:bg-teal-700 shadow-md"
      >
        Zarejestruj się
      </Button>
    </div>
  );

  return (
    <header className="bg-white shadow-md sticky top-0 z-50 border-b border-slate-200">
      <div className="px-4 sm:px-6 lg:px-8 py-3 max-w-7xl mx-auto">
        <div className="flex items-center justify-between h-12">
          <Link
            to="/"
            className="flex items-center gap-3"
          >
            <div className="h-8 w-8 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-800">Moje Badania</h1>
          </Link>

          <div className="flex items-center gap-4 sm:gap-6">
            <nav className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    linkClasses,
                    'text-sm font-medium py-2 px-3 rounded-md hover:bg-teal-50',
                    location.pathname === item.href && 'text-teal-700 bg-teal-50',
                  )}
                >
                  {item.name}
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
