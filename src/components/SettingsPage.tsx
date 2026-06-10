import React, { useState } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { useToast } from '@/hooks/use-toast';
import { User as UserType } from '@/types';

interface SettingsPageProps {
  user: UserType;
  onLogout: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ user, onLogout }) => {
  const { toast } = useToast();
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleDarkMode = () => {
    const newDark = !darkMode;
    setDarkMode(newDark);
    if (newDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('campus-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('campus-theme', 'light');
    }
    toast({ title: newDark ? 'Dark mode enabled' : 'Light mode enabled' });
  };

  const clearLocalData = () => {
    if (confirm('Clear all local posts, chats, and events? This cannot be undone.')) {
      localStorage.removeItem('collegebuzz_posts');
      localStorage.removeItem('collegebuzz_chats');
      localStorage.removeItem('collegebuzz_communities');
      localStorage.removeItem('collegebuzz_events');
      toast({ title: 'Local data cleared', description: 'Refresh the app to see changes.' });
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-16 px-4">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight">Settings</h1>
        <p className="text-text-muted mt-1">Manage your campus experience</p>
      </div>

      <div className="space-y-3">
        <GlassCard className="p-0 overflow-hidden">
          <div className="settings-row">
            <div>
              <div className="font-medium">Dark Mode</div>
              <div className="text-sm text-text-muted">Switch between light and dark themes</div>
            </div>
            <button 
              onClick={toggleDarkMode}
              className={`w-12 h-7 rounded-full relative transition ${darkMode ? 'bg-primary' : 'bg-white/30'}`}
            >
              <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition ${darkMode ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </div>

          <div className="settings-row">
            <div>
              <div className="font-medium">Notifications</div>
              <div className="text-sm text-text-muted">Push & in-app alerts</div>
            </div>
            <div className="text-primary text-sm font-medium">Enabled</div>
          </div>
        </GlassCard>

        <GlassCard className="p-0 overflow-hidden">
          <div className="settings-row cursor-pointer active:bg-white/5" onClick={() => toast({ title: 'Privacy settings coming in next update' })}>
            <div>
              <div className="font-medium">Privacy</div>
              <div className="text-sm text-text-muted">Who can see your profile & posts</div>
            </div>
            <div className="text-text-muted">→</div>
          </div>

          <div className="settings-row cursor-pointer active:bg-white/5" onClick={clearLocalData}>
            <div>
              <div className="font-medium text-red-500">Clear Local Data</div>
              <div className="text-sm text-text-muted">Remove all cached posts, chats & events</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="text-sm text-text-muted mb-4">Account</div>
          <div className="font-medium mb-1">{user.name}</div>
          <div className="text-sm text-text-muted mb-4">{user.roll} • {user.department}</div>

          <GlassButton variant="secondary" onClick={onLogout} className="w-full">
            Sign Out
          </GlassButton>
        </GlassCard>

        <div className="text-center text-xs text-text-muted pt-4">
          College Buzz • Premium Campus Edition<br />
          All data stored locally for privacy
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
