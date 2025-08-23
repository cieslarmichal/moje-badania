import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { FileText, Activity, Heart, User, LogOut, Info, CreditCard } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/Tooltip';
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from '@/components/ui/Menubar';
import { Button } from './ui/Button';

const appSections = [
  { name: 'Dokumenty', href: '/documents', icon: FileText },
  { name: 'Analiza krwi', href: '/blood-analysis', icon: Activity },
  { name: 'Profilaktyka', href: '/prevention', icon: Heart },
];

const publicSections = [
  { name: 'O nas', href: '/about', icon: Info },
  { name: 'Subskrypcje', href: '/subscriptions', icon: CreditCard },
];

export default function Header() {
  const { userData } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const initial = (userData?.email?.[0] || 'U').toUpperCase();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="flex items-center px-4 sm:px-6 lg:px-8 py-2">
        {/* Left side - Logo - Fixed width */}
        <div className="w-48 flex items-center">
          <Link
            to="/"
            className="flex items-center gap-2"
          >
            <div className="h-9 w-9 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <span className="hidden sm:block text-xl font-bold text-slate-800">Moje Badania</span>
          </Link>
        </div>

        {/* Center - Navigation - Flexible */}
        <nav className="flex-1 flex justify-center gap-1">
          <TooltipProvider>
            {userData
              ? // Authenticated user sections
                appSections.map((item) => {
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
                })
              : // Public sections for non-authenticated users
                publicSections.map((item) => {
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

        {/* Right side - Auth buttons/Profile - Fixed width */}
        <div className="w-48 flex items-center justify-end">
          {userData ? (
            <div className="min-w-[120px] flex justify-end">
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
                        navigate('/my-subscription');
                      }}
                      className="pt-2 hover:text-primary cursor-pointer flex items-center gap-2"
                    >
                      <CreditCard className="h-4 w-4" />
                      Subskrypcja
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
            </div>
          ) : (
            <div className="min-w-[120px] flex items-center gap-2 justify-end">
              <Button
                variant="link"
                size="sm"
                onClick={() => navigate('/login')}
                className="px-3 py-2 text-sm text-slate-600"
              >
                Zaloguj się
              </Button>
              <Button
                size="sm"
                onClick={() => navigate('/login?tab=register')}
                className="text-sm px-4 py-2 hover:from-teal-700 hover:to-emerald-600
             transition-all duration-300 font-semibold text-white rounded-md"
              >
                Zarejestruj się
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
