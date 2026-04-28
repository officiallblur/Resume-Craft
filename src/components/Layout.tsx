import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../lib/AuthContext';
import { 
  Sparkles, 
  LayoutDashboard, 
  FileText, 
  Mail, 
  History, 
  Settings, 
  Edit3, 
  Eye, 
  Share2,
  User,
  LogOut,
  LogIn
} from 'lucide-react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signIn, logout } = useAuth();
  const currentPath = location.pathname;

  const navItems = [
    { name: 'Details', path: '/', icon: Edit3 },
    { name: 'AI Writer', path: '/ai-writer', icon: Sparkles },
    { name: 'Preview', path: '/preview', icon: Eye },
    { name: 'Cover Letter', path: '/cover-letter', icon: Mail },
  ];

  const sidebarItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Resumes', path: '/resumes', icon: FileText },
    { name: 'Cover Letters', path: '/cover-letter', icon: Mail },
    { name: 'AI History', path: '/ai-history', icon: History },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Top Bar */}
      <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_32px_48px_rgba(0,51,88,0.06)] h-20 flex justify-between items-center px-8">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="text-2xl font-extrabold text-primary font-headline tracking-tighter">Resume Craft</span>
        </div>
        
        <nav className="hidden md:flex gap-8 items-center">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "font-medium transition-colors",
                currentPath === item.path 
                  ? "text-primary font-semibold border-b-2 border-primary" 
                  : "text-on-surface-variant hover:text-primary"
              )}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-primary font-headline leading-none">{user.displayName}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-white overflow-hidden shadow-sm border-2 border-white">
                <img 
                  src={user.photoURL || "https://picsum.photos/seed/user/100/100"} 
                  alt="User" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </>
          ) : (
            <button 
              onClick={signIn}
              className="bg-primary text-on-primary px-6 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
          )}
        </div>
      </header>

      <div className="flex flex-1 pt-20 pb-24 md:pb-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 flex-shrink-0 p-8">
          <nav className="sticky top-28 flex flex-col gap-2">
            {user && (
              <div className="flex items-center gap-4 mb-8 px-4">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-container-high">
                  <img 
                    src={user.photoURL || "https://picsum.photos/seed/user/100/100"} 
                    alt={user.displayName || "User"} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <p className="text-primary font-bold font-headline text-sm">{user.displayName}</p>
                </div>
              </div>
            )}

            {sidebarItems.map((item) => (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={cn(
                  "px-4 py-3 rounded-r-full flex items-center gap-3 transition-all duration-200 group",
                  currentPath === item.path 
                    ? "bg-primary/10 text-primary" 
                    : "text-on-surface-variant hover:bg-surface-container-low"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5",
                  currentPath === item.path ? "text-primary" : "group-hover:text-primary"
                )} />
                <span className="font-medium">{item.name}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-4 md:px-8 max-w-5xl mx-auto py-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-3 pb-safe bg-surface-container-lowest/80 backdrop-blur-xl z-50 shadow-[0_-8px_24px_rgba(0,51,88,0.04)] rounded-t-xl">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center justify-center py-1 px-4 transition-all",
              currentPath === item.path 
                ? "text-primary bg-secondary-container rounded-lg scale-100" 
                : "text-on-surface-variant scale-95 opacity-60"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase tracking-wider mt-1">{item.name}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
