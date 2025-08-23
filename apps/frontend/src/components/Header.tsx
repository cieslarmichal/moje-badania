import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { FileText, Activity, Heart, LogIn, User, LogOut } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/Tooltip';
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from '@/components/ui/Menubar';

const appSections = [
  { name: 'Dokumenty', href: '/documents', icon: FileText },
  { name: 'Analiza krwi', href: '/blood-analysis', icon: Activity },
  { name: 'Profilaktyka', href: '/prevention', icon: Heart },
];

export default function Header() {
  const { userData } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const initial = (userData?.email?.[0] || 'U').toUpperCase();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-2">
        <Link
          to="/"
          className="flex items-center gap-2"
        >
          <div className="h-9 w-9 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-lg">M</span>
          </div>
          <span className="hidden sm:block text-xl font-bold text-slate-800">Moje Badania</span>
        </Link>

        <nav className="flex-1 flex justify-center gap-1">
          <TooltipProvider>
            {appSections.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => navigate(item.href)}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'relative h-12 w-32 sm:w-40 md:w-48 rounded-lg flex flex-col items-center justify-center cursor-pointer',
                        'text-slate-500 hover:text-teal-600 hover:bg-slate-100 transition-colors',
                        isActive && 'text-teal-600',
                      )}
                    >
                      <item.icon className="h-8 w-8" />
                      {isActive && (
                        <span className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 w-16 sm:w-20 md:w-24 h-1 bg-teal-600 rounded-full" />
                      )}
                      <span className="sr-only">{item.name}</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">{item.name}</TooltipContent>
                </Tooltip>
              );
            })}
          </TooltipProvider>
        </nav>

        <div className="flex items-center gap-3">
          {userData ? (
            <Menubar className="rounded-none space-x-0 border-none data-[state=open]:!bg-none">
              <MenubarMenu>
                <MenubarTrigger
                  omitOpenBg
                  className="h-10 w-10 rounded-full overflow-hidden bg-slate-200 ring-1 ring-slate-300 hover:ring-teal-500 transition p-0 cursor-pointer"
                >
                  <span className="h-full w-full flex items-center justify-center text-sm font-semibold text-slate-700">
                    {initial}
                  </span>
                </MenubarTrigger>
                <MenubarContent>
                  <MenubarItem
                    onClick={() => {
                      navigate('/my-profile');
                    }}
                    className="pt-2 hover:text-primary cursor-pointer flex items-center gap-2"
                  >
                    <User className="h-4 w-4" />
                    Mój profil
                  </MenubarItem>
                  <MenubarSeparator />
                  <MenubarItem
                    onClick={() => {
                      navigate('/logout');
                    }}
                    className="pt-2 hover:text-primary cursor-pointer flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Wyloguj się
                  </MenubarItem>
                </MenubarContent>
              </MenubarMenu>
            </Menubar>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="flex items-center gap-1 px-3 py-2 text-sm text-slate-600 hover:text-teal-600 cursor-pointer"
            >
              <LogIn className="h-4 w-4" /> Zaloguj się
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
