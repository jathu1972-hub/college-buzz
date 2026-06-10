import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Users, MessageCircle, User, Search, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AnimatedDockProps {
  className?: string;
}

const dockItems = [
  { path: '/feed', icon: Home, label: 'Feed' },
  { path: '/communities', icon: Users, label: 'Communities' },
  { path: '/messages', icon: MessageCircle, label: 'Messages' },
  { path: '/directory', icon: Search, label: 'Directory' },
  { path: '/events', icon: Calendar, label: 'Events' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export const AnimatedDock: React.FC<AnimatedDockProps> = ({ className }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path || (path === '/feed' && (location.pathname === '/' || location.pathname === ''));

  return (
    <nav className={cn("fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] md:hidden", className)}>
      <div className="floating-dock flex items-center gap-1 px-2 py-2 shadow-2xl">
        {dockItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "relative flex flex-col items-center justify-center w-12 h-12 rounded-2xl transition-all touch-target",
                active ? "bg-primary-container text-on-primary-container shadow-lg" : "text-on-surface-variant active:bg-white/10"
              )}
            >
              <Icon className={cn("w-5 h-5", active && "scale-110")} />
              {active && <div className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-white" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
