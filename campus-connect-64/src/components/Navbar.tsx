import React from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Home, Users, MessageCircle, LogOut } from 'lucide-react';
import { User } from '@/types';

interface NavbarProps {
  user: User;
  activeTab: 'feed' | 'communities' | 'messages';
  onTabChange: (tab: 'feed' | 'communities' | 'messages') => void;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, activeTab, onTabChange, onLogout }) => {
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 border-b border-border">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 buzz-gradient rounded-lg flex items-center justify-center">
              <span className="text-lg font-bold text-primary-foreground">CB</span>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-buzz-blue bg-clip-text text-transparent">
                College Buzz
              </h1>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center space-x-1">
            <Button
              variant={activeTab === 'feed' ? 'default' : 'ghost'}
              onClick={() => onTabChange('feed')}
              className={activeTab === 'feed' ? 'buzz-gradient' : 'hover:bg-primary/10'}
            >
              <Home className="w-4 h-4 mr-2" />
              Feed
            </Button>
            
            <Button
              variant={activeTab === 'communities' ? 'default' : 'ghost'}
              onClick={() => onTabChange('communities')}
              className={activeTab === 'communities' ? 'buzz-gradient' : 'hover:bg-primary/10'}
            >
              <Users className="w-4 h-4 mr-2" />
              Communities
            </Button>
            
            <Button
              variant={activeTab === 'messages' ? 'default' : 'ghost'}
              onClick={() => onTabChange('messages')}
              className={activeTab === 'messages' ? 'buzz-gradient' : 'hover:bg-primary/10'}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Messages
            </Button>
          </div>

          {/* User Profile */}
          <div className="flex items-center space-x-3">
            <div className="text-right hidden sm:block">
              <p className="font-medium text-sm">{user.name}</p>
              <div className="flex items-center space-x-1">
                <Badge variant="secondary" className="text-xs">
                  {user.department}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {user.batch}
                </Badge>
              </div>
            </div>
            
            <Avatar>
              <AvatarFallback className="buzz-gradient text-primary-foreground font-semibold">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;