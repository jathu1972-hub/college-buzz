import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Check, CheckCheck, Phone, Video } from 'lucide-react';
import { ChatMessage, User } from '@/types';
import { studentsData } from '@/data/students';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

// Bubble OS glass (logic 100% original)
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassInput } from '@/components/ui/GlassInput';

interface MessagesProps {
  user: User;
}

const Messages: React.FC<MessagesProps> = ({ user }) => {
  const [chats, setChats] = useState<{[key: string]: ChatMessage[]}>({});
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Get other students for chat list
  const otherStudents = studentsData.filter(student => student.roll_no !== user.roll);

  // Real friend system (local as "DB" for demo; replace with Supabase friend_requests + friends table for production)
  const getFriends = (): string[] => {
    const friends = JSON.parse(localStorage.getItem('collegebuzz_friends') || '[]');
    return friends;
  };

  const isFriend = (roll: string): boolean => {
    return getFriends().includes(roll);
  };

  const acceptFriendRequest = (fromRoll: string) => {
    let friends = getFriends();
    if (!friends.includes(fromRoll)) friends.push(fromRoll);
    localStorage.setItem('collegebuzz_friends', JSON.stringify(friends));

    // Also remove from requests
    const requests = JSON.parse(localStorage.getItem('collegebuzz_friend_requests') || '{}');
    if (requests[user.roll]) {
      requests[user.roll] = requests[user.roll].filter((r: string) => r !== fromRoll);
      localStorage.setItem('collegebuzz_friend_requests', JSON.stringify(requests));
    }
    toast({ title: 'Friend request accepted' });
    // Force re-render by state change if needed
  };

  useEffect(() => {
    const savedChats = localStorage.getItem('collegebuzz_chats');
    if (savedChats) {
      setChats(JSON.parse(savedChats));
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chats, activeChat]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const saveChats = (newChats: {[key: string]: ChatMessage[]}) => {
    localStorage.setItem('collegebuzz_chats', JSON.stringify(newChats));
    setChats(newChats);
  };

  const openChat = (rollNo: string) => {
    if (!isFriend(rollNo)) {
      toast({ title: 'Friendship required', description: 'Send and accept a friend request first to chat.' });
      return;
    }
    setActiveChat(rollNo);
    
    // Mark messages as seen
    if (chats[rollNo]) {
      const updatedMessages = chats[rollNo].map(msg => 
        msg.to === user.roll ? { ...msg, seen: true } : msg
      );
      
      const updatedChats = { ...chats, [rollNo]: updatedMessages };
      saveChats(updatedChats);
    }
  };

  const sendMessage = () => {
    if (!messageText.trim() || !activeChat) {
      toast({
        title: "Empty message",
        description: "Please type a message",
        variant: "destructive"
      });
      return;
    }
    if (!isFriend(activeChat)) {
      toast({ title: 'Cannot send', description: 'You must be friends to message.' });
      return;
    }

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      from: user.roll,
      to: activeChat,
      text: messageText,
      timestamp: new Date().toISOString(),
      seen: false
    };

    const chatKey = activeChat;
    const updatedChats = {
      ...chats,
      [chatKey]: [...(chats[chatKey] || []), newMessage]
    };

    saveChats(updatedChats);
    setMessageText('');
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const getLastMessage = (rollNo: string) => {
    const chatMessages = chats[rollNo] || [];
    if (chatMessages.length === 0) return null;
    return chatMessages[chatMessages.length - 1];
  };

  const getUnreadCount = (rollNo: string) => {
    const chatMessages = chats[rollNo] || [];
    return chatMessages.filter(msg => msg.to === user.roll && !msg.seen).length;
  };

  const activeStudent = otherStudents.find(student => student.roll_no === activeChat);
  const activeChatMessages = activeChat ? (chats[activeChat] || []) : [];

  const navigate = useNavigate();

  // Live sync across tabs for real-time feel (storage events)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'collegebuzz_chats') {
        setChats(e.newValue ? JSON.parse(e.newValue) : {});
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-120px)] flex glass-card overflow-hidden">
      {/* Chat List - premium sidebar */}
      <div className="w-80 border-r border-white/10 flex flex-col bg-white/5">
        <div className="p-6 border-b border-white/10">
          <div className="text-2xl font-semibold tracking-tight">Messages</div>
          <div className="text-sm text-text-muted">Your campus conversations</div>
        </div>

        <div className="overflow-y-auto flex-1 py-2">
          {/* Pending Friend Requests - real flow */}
          {(() => {
            const requests = JSON.parse(localStorage.getItem('collegebuzz_friend_requests') || '{}');
            const pending = (requests[user.roll] || []).map((roll: string) => studentsData.find(s => s.roll_no === roll)).filter(Boolean);
            return pending.length > 0 && (
              <div className="px-4 py-2 text-xs uppercase tracking-widest text-text-muted">Pending Requests</div>
            ) && pending.map((student: any) => (
              <div key={student.roll_no} className="mx-2 my-1 px-4 py-3.5 rounded-2xl flex gap-3 bg-yellow-500/10">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex-shrink-0 flex items-center justify-center text-white font-semibold">
                  {getInitials(student.student_name)}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{student.student_name}</div>
                  <button onClick={() => acceptFriendRequest(student.roll_no)} className="text-xs bg-primary text-white px-3 py-1 rounded mt-1">Accept Request</button>
                </div>
              </div>
            ));
          })()}

          {/* Only show FRIENDS in chat list (real rule enforcement) */}
          {otherStudents.filter(s => isFriend(s.roll_no)).map(student => {
            const last = getLastMessage(student.roll_no);
            const unread = getUnread(student.roll_no);
            const isActive = activeChat === student.roll_no;
            return (
              <div
                key={student.roll_no}
                onClick={() => openChat(student.roll_no)}
                className={`mx-2 my-1 px-4 py-3.5 rounded-2xl flex gap-3 cursor-pointer transition ${isActive ? 'bg-primary/10' : 'hover:bg-white/40'}`}
              >
                <div 
                  onClick={(e) => { e.stopPropagation(); window.location.href = `/profile?user=${student.roll_no}`; }}
                  className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary/70 to-accent/60 flex-shrink-0 flex items-center justify-center text-white font-semibold cursor-pointer"
                >
                  {getInitials(student.student_name)}
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex justify-between">
                    <div className="font-medium truncate">{student.student_name}</div>
                    {unread > 0 && <div className="text-[10px] px-1.5 py-px bg-primary text-white rounded-full self-start">{unread}</div>}
                  </div>
                  <div className="text-sm text-text-muted truncate">
                    {last ? (last.from === user.roll ? `You: ${last.text}` : last.text) : 'Say hello'}
                  </div>
                </div>
              </div>
            );
          })}

          {otherStudents.filter(s => isFriend(s.roll_no)).length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-text-muted">
              No friends yet. Send friend requests from the Directory to enable chat and calls.
            </div>
          )}
        </div>
      </div>

      {/* Conversation Area - Apple Messages inspired */}
      <div className="flex-1 flex flex-col">
        {activeChat && activeStudent ? (
          <>
            {/* Header - clickable profile + conditional real calls (only after friendship) */}
            <div className="px-6 py-4 border-b border-white/10 flex items-center gap-4 bg-white/30">
              <div 
                onClick={() => window.location.href = `/profile?user=${activeStudent.roll_no}`}
                className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold cursor-pointer"
              >
                {getInitials(activeStudent.student_name)}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{activeStudent.student_name}</div>
                <div className="text-xs text-emerald-500">Online • Friends</div>
              </div>
              {isFriend(activeChat) && (
                <div className="flex gap-2">
                  <GlassButton size="sm" variant="secondary" onClick={() => navigate('/voice-call')}>
                    <Phone className="w-4 h-4" />
                  </GlassButton>
                  <GlassButton size="sm" variant="secondary" onClick={() => navigate('/voice-call')}>
                    <Video className="w-4 h-4" />
                  </GlassButton>
                </div>
              )}
            </div>

            {/* Messages - glass bubbles with premium feel */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[radial-gradient(#00000008_0.5px,transparent_1px)] bg-[length:3px_3px]">
              {activeChatMessages.length === 0 && (
                <div className="h-full flex items-center justify-center text-text-muted">No messages yet. Start the conversation.</div>
              )}
              {activeChatMessages.map(msg => {
                const own = msg.from === user.roll;
                return (
                  <div key={msg.id} className={`flex ${own ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] px-4 py-3 text-[15px] leading-snug shadow-sm ${own ? 'message-bubble-sent' : 'message-bubble-received'}`}>
                      {msg.text}
                      <div className={`text-[10px] mt-1 flex items-center gap-1 ${own ? 'text-white/70 justify-end' : 'text-text-muted/70'}`}>
                        {formatTime(msg.timestamp)}
                        {own && (msg.seen ? <CheckCheck className="w-3 h-3" /> : <Check className="w-3 h-3" />)}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input - premium pill */}
            <div className="p-4 border-t border-white/10 bg-white/30">
              <div className="flex gap-2">
                <GlassInput
                  placeholder="Message..."
                  value={messageText}
                  onChange={e => setMessageText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  className="flex-1"
                />
                <GlassButton onClick={sendMessage} disabled={!messageText.trim()}>
                  <Send className="w-4 h-4" />
                </GlassButton>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center p-10">
            <div>
              <div className="mx-auto w-16 h-16 rounded-3xl glass-card flex items-center justify-center mb-4 text-3xl">💬</div>
              <div className="font-semibold text-xl">Select a conversation</div>
              <p className="text-text-muted mt-1">Choose someone from the list to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;