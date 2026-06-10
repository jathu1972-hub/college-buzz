import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Users, MessageCircle, User, Search, Calendar, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GlassSidebarProps {
  className?: string;
}

const items = [
  { path: '/feed', icon: Home, label: 'Feed' },
  { path: '/communities', icon: Users, label: 'Communities' },
  { path: '/messages', icon: MessageCircle, label: 'Messages' },
  { path: '/directory', icon: Search, label: 'Directory' },
  { path: '/events', icon: Calendar, label: 'Events' },
  { path: '/notifications', icon: Bell, label: 'Notifications' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export const GlassSidebar: React.FC<GlassSidebarProps> = ({ className }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path || (path === '/feed' && location.pathname === '/');

  return (
    <aside className={cn("hidden lg:flex flex-col w-64 shrink-0 border-r border-white/10 bg-surface/40 backdrop-blur-xl p-4", className)}>
      <div className="px-3 pt-3 pb-8">
        <div className="font-extrabold text-3xl tracking-[-2px] text-white">College Buzz</div>
        <div className="text-[10px] text-on-surface-variant tracking-[3px] mt-0.5">CAMPUS BUBBLE OS</div>
      </div>

      <div className="space-y-1">
        {items.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all text-left touch-target",
                active ? "bg-primary-container text-on-primary-container shadow" : "text-on-surface-variant hover:bg-white/5 hover:text-on-surface"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-auto px-4 py-6 text-[10px] text-on-surface-variant/50">
        Local • Private • Instant
      </div>
    </aside>
  );
};
