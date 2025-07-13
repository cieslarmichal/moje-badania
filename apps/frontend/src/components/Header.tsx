import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from './ui/Button';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarTrigger } from './ui/Menubar';
import { cn } from '../lib/utils';

const navItems = [
  { name: 'Szkolenia', href: '/trainings' },
  { name: 'O nas', href: '/about' },
];

const userProfiles: Record<string, { url: string; label: string }> = {
  student: {
    url: '/my-profile',
    label: 'Mój profil',
  },
  admin: {
    url: '/admin',
    label: 'Panel admina',
  },
};

export default function Header() {
  const { userData, userDataInitialized } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const linkClasses =
    '[&.active]:font-extrabold hover:text-primary [&.active]:text-primary underline-offset-8 decoration-[3px] text-nowrap';

  const renderedAuthSection = !userDataInitialized ? null : userData ? (
    <>
      {userData.role === 'company' ? (
        <Menubar className="rounded-none space-x-0 border-none data-[state=open]:!bg-none">
          <MenubarMenu>
            <MenubarTrigger
              omitOpenBg
              className={cn(linkClasses, 'text-gray-700')}
            >
              <Link
                to={'/my-company'}
                className={cn(
                  linkClasses,
                  location.pathname.includes('/my-company') ? 'text-orange-700' : 'text-gray-700',
                )}
                onClick={(e) => {
                  e.preventDefault();
                }}
              >
                Moja firma
              </Link>
            </MenubarTrigger>
            <MenubarContent>
              <MenubarItem
                onClick={() => {
                  navigate('/my-company/trainings');
                }}
                className="pt-2 hover:text-primary"
              >
                Szkolenia
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem
                onClick={() => {
                  navigate('/my-company');
                }}
                className="pt-2 hover:text-primary"
              >
                Dane firmy
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      ) : (
        <Link
          className={cn(
            'hover:bg-gray-100 px-3 py-2 rounded-lg text-sm text-gray-700 font-medium',
            location.pathname === userProfiles[userData.role].url ? 'text-orange-700' : 'text-gray-700',
          )}
          to={userProfiles[userData.role].url}
        >
          {userProfiles[userData.role].label}
        </Link>
      )}
      <Link
        className="hover:bg-gray-100 px-3 py-2 rounded-lg text-sm text-gray-700 font-medium"
        to={'/logout'}
      >
        Wyloguj się
      </Link>
    </>
  ) : (
    <>
      <Link
        className="hover:bg-gray-100 px-3 py-2 rounded-lg text-sm text-gray-700 font-medium mr-2"
        to={'/login?tab=login'}
      >
        Zaloguj się
      </Link>
      <Button
        className="px-3 sm:px-6 rounded-lg whitespace-nowrap bg-orange-700 py-5 font-medium"
        onClick={() => navigate('/login?tab=register')}
      >
        Zarejestruj się
      </Button>
    </>
  );

  return (
    <header className="bg-background shadow-sm sticky top-0 z-50">
      <div className="px-6 py-1">
        <div className="flex items-center justify-between h-14">
          <Link to="/">
            <img
              src="https://ccdskills.pl/wp-content/uploads/2025/02/CCD-Skills-logo-blk__rgb.png"
              alt="CCD"
              className="h-12 w-auto"
            />
          </Link>

          <div className="flex items-center gap-1">
            <nav className="hidden md:flex items-center space-x-4 mr-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`relative hover:bg-gray-100 px-3 py-2 rounded-lg text-sm font-medium ${
                    location.pathname === item.href ? 'text-orange-700' : 'text-gray-700'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
            <div className="w-[2px] h-6 bg-red-500/20 mx-2" />

            <div className="flex items-center">{renderedAuthSection}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
