import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Users, MessageCircle, User, Bell, Search, LogOut } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User as UserType } from '@/types';
import { cn } from '@/lib/utils';

interface GlassNavbarProps {
  user: UserType;
  onLogout: () => void;
}

const navItems = [
  { path: '/feed', label: 'Feed', icon: Home },
  { path: '/communities', label: 'Communities', icon: Users },
  { path: '/messages', label: 'Messages', icon: MessageCircle },
  { path: '/directory', label: 'Directory', icon: Search },
  { path: '/events', label: 'Events', icon: Bell },
];

export const GlassNavbar: React.FC<GlassNavbarProps> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const isActive = (path: string) => location.pathname === path || (path === '/feed' && location.pathname === '/');

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-pill mx-4 mt-4 md:mx-auto md:max-w-5xl border border-white/10">
      <div className="flex items-center justify-between px-4 md:px-6 h-16">
        <div onClick={() => navigate('/feed')} className="flex items-center gap-3 cursor-pointer select-none">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-primary-container to-[#5441e3] flex items-center justify-center">
            <span className="text-white font-bold text-lg tracking-[-1px]">CB</span>
          </div>
          <div className="hidden sm:block">
            <div className="font-extrabold text-xl tracking-[-1.5px] bg-gradient-to-r from-white via-primary to-secondary bg-clip-text text-transparent">College Buzz</div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all touch-target",
                  active ? "bg-primary-container text-on-primary-container shadow" : "text-on-surface-variant hover:bg-white/5 hover:text-on-surface"
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/notifications')} className="w-10 h-10 rounded-full glass-pill flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors touch-target">
            <Bell className="w-4 h-4" />
          </button>

          <button onClick={() => navigate('/settings')} className="w-10 h-10 rounded-full glass-pill flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors touch-target" title="Settings">
            ⚙
          </button>

          <button onClick={() => navigate('/profile')} className="flex items-center gap-2.5 pl-1 pr-4 py-1 rounded-full glass-pill hover:bg-white/5 transition-colors touch-target">
            <Avatar className="w-8 h-8 ring-1 ring-white/10">
              <AvatarFallback className="bg-primary-container text-on-primary-container text-xs font-bold">{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <span className="hidden sm:block text-sm font-medium truncate max-w-[110px]">{user.name.split(' ')[0]}</span>
          </button>

          <button onClick={onLogout} className="w-10 h-10 rounded-full glass-pill flex items-center justify-center text-on-surface-variant hover:text-destructive hover:bg-destructive/10 transition-colors touch-target" title="Logout">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  );
};
