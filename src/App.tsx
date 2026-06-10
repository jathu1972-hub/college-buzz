import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { User } from "@/types";

// Core screens (logic 100% preserved, only presentation updated)
import CampusLogin from "@/components/CampusLogin";
import Feed from "@/components/Feed";
import Communities from "@/components/Communities";
import Messages from "@/components/Messages";

// New functional screens (real logic based on existing data patterns)
import ProfilePage from "@/components/ProfilePage";
import NotificationsPage from "@/components/NotificationsPage";
import DirectoryPage from "@/components/DirectoryPage";
import EventsPage from "@/components/EventsPage";
import VoiceCallPage from "@/components/VoiceCallPage";
import SettingsPage from "@/components/SettingsPage";

// Glass Bubble OS chrome
import { GlassNavbar } from "@/components/ui/GlassNavbar";
import { AnimatedDock } from "@/components/ui/AnimatedDock";
import { GlassSidebar } from "@/components/ui/GlassSidebar";
import { BubbleBackground } from "@/components/ui/BubbleBackground";

const queryClient = new QueryClient();

// Simple user context via props (no new global state beyond original localStorage pattern)
const AppContent = ({ user, handleLogin, handleLogout }: { 
  user: User | null; 
  handleLogin: (userData: User) => void; 
  handleLogout: () => void; 
}) => {
  if (!user) {
    return <CampusLogin onLogin={handleLogin} />;
  }

  return (
    <BrowserRouter>
      <div className="bubble-os min-h-screen bg-[#0e0d16] text-[#e5e0ee] pb-20 md:pb-0">
        <BubbleBackground variant="default" intensity={4} />

        <GlassNavbar user={user} onLogout={handleLogout} />

        <div className="flex">
          <GlassSidebar className="pt-20" />

          <main className="flex-1 pt-20 md:pt-24 px-4 md:px-8 max-w-[1100px] mx-auto w-full">
            <Routes>
              <Route path="/" element={<Navigate to="/feed" replace />} />
              <Route path="/feed" element={<Feed user={user} />} />
              <Route path="/communities" element={<Communities user={user} />} />
              <Route path="/messages" element={<Messages user={user} />} />
              <Route path="/profile" element={<ProfilePage user={user} onLogout={handleLogout} />} />
              <Route path="/notifications" element={<NotificationsPage user={user} />} />
              <Route path="/directory" element={<DirectoryPage user={user} />} />
              <Route path="/events" element={<EventsPage user={user} />} />
              <Route path="/calendar" element={<EventsPage user={user} />} />
              <Route path="/voice-call" element={<VoiceCallPage user={user} />} />
              <Route path="/settings" element={<SettingsPage user={user} onLogout={handleLogout} />} />
              <Route path="*" element={<Navigate to="/feed" replace />} />
            </Routes>
          </main>
        </div>

        <AnimatedDock />
      </div>
    </BrowserRouter>
  );
};

const App = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('collegebuzz_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (userData: User) => {
    localStorage.setItem('collegebuzz_user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('collegebuzz_user');
    setUser(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0e0d16]">
        <div className="text-[#e5e0ee]">Loading...</div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AppContent user={user} handleLogin={handleLogin} handleLogout={handleLogout} />
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
