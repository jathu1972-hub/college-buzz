import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Check, CheckCheck } from 'lucide-react';
import { ChatMessage, User } from '@/types';
import { studentsData } from '@/data/students';
import { useToast } from '@/hooks/use-toast';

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

  return (
    <div className="h-[calc(100vh-120px)] flex bg-background">
      {/* Sidebar - Chat List */}
      <div className="w-1/3 border-r border-border bg-card overflow-y-auto">
        <div className="p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Messages</h2>
          <p className="text-sm text-muted-foreground">Connect with your classmates</p>
        </div>
        
        <div className="space-y-1">
          {otherStudents.map(student => {
            const lastMessage = getLastMessage(student.roll_no);
            const unreadCount = getUnreadCount(student.roll_no);
            
            return (
              <div
                key={student.roll_no}
                onClick={() => openChat(student.roll_no)}
                className={`p-4 cursor-pointer transition-colors hover:bg-muted/50 ${
                  activeChat === student.roll_no ? 'bg-muted' : ''
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarFallback className={`${
                      activeChat === student.roll_no 
                        ? 'buzz-gradient text-primary-foreground' 
                        : 'bg-gradient-to-br from-primary/20 to-buzz-blue/20 text-primary'
                    } font-semibold`}>
                      {getInitials(student.student_name)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium truncate">{student.student_name}</p>
                      {unreadCount > 0 && (
                        <span className="bg-primary text-primary-foreground text-xs rounded-full px-2 py-1 min-w-[1.25rem] h-5 flex items-center justify-center">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm text-muted-foreground truncate">
                      {lastMessage 
                        ? lastMessage.from === user.roll 
                          ? `You: ${lastMessage.text}` 
                          : lastMessage.text
                        : 'Start a conversation'
                      }
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeChat && activeStudent ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border bg-card">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback className="buzz-gradient text-primary-foreground font-semibold">
                    {getInitials(activeStudent.student_name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{activeStudent.student_name}</p>
                  <p className="text-sm text-muted-foreground">{activeStudent.roll_no}</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeChatMessages.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  <p>No messages yet. Say hello! 👋</p>
                </div>
              ) : (
                activeChatMessages.map(message => {
                  const isOwn = message.from === user.roll;
                  
                  return (
                    <div key={message.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-lg p-3 ${
                        isOwn 
                          ? 'buzz-gradient text-primary-foreground' 
                          : 'bg-muted text-muted-foreground'
                      }`}>
                        <p className="text-sm leading-relaxed">{message.text}</p>
                        <div className={`flex items-center justify-end space-x-1 mt-1 ${
                          isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground/70'
                        }`}>
                          <span className="text-xs">{formatTime(message.timestamp)}</span>
                          {isOwn && (
                            message.seen ? (
                              <CheckCheck className="w-3 h-3" />
                            ) : (
                              <Check className="w-3 h-3" />
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-border bg-card">
              <div className="flex space-x-2">
                <Input
                  placeholder="Type a message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  className="flex-1"
                />
                <Button 
                  onClick={sendMessage}
                  className="buzz-gradient hover:opacity-90 transition-opacity"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center">
            <div>
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-buzz-blue/20 flex items-center justify-center">
                <Send className="w-12 h-12 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Select a chat</h3>
              <p className="text-muted-foreground">Choose a classmate to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;