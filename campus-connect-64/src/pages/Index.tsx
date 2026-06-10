import React, { useState, useEffect } from 'react';
import CampusLogin from '@/components/CampusLogin';
import Navbar from '@/components/Navbar';
import Feed from '@/components/Feed';
import Communities from '@/components/Communities';
import Messages from '@/components/Messages';
import { User } from '@/types';

const Index = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'feed' | 'communities' | 'messages'>('feed');

  useEffect(() => {
    const savedUser = localStorage.getItem('collegebuzz_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('collegebuzz_user');
    setUser(null);
    setActiveTab('feed');
  };

  const renderContent = () => {
    if (!user) return null;

    switch (activeTab) {
      case 'feed':
        return <Feed user={user} />;
      case 'communities':
        return <Communities user={user} />;
      case 'messages':
        return <Messages user={user} />;
      default:
        return <Feed user={user} />;
    }
  };

  if (!user) {
    return <CampusLogin onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen campus-bg">
      <Navbar 
        user={user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
      />
      <main className="pt-4 pb-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default Index;
