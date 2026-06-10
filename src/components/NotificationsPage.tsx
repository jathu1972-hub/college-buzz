import React, { useState } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { BubbleBackground } from '@/components/ui/BubbleBackground';
import { NotificationBubble } from '@/components/ui/NotificationBubble';
import { useToast } from '@/hooks/use-toast';

const NotificationsPage: React.FC<{ user: any }> = ({ user }) => {
  const { toast } = useToast();
  const [notifs, setNotifs] = useState(() => {
    // Derive real activity from existing storage (no new mock data)
    const posts = JSON.parse(localStorage.getItem('collegebuzz_posts') || '[]');
    const chats = JSON.parse(localStorage.getItem('collegebuzz_chats') || '{}');
    const items: any[] = [];
    if (posts[0]) items.push({ id: 'p1', title: 'New post from ' + posts[0].user, description: posts[0].text.slice(0, 68), time: 'just now' });
    Object.keys(chats).slice(0, 2).forEach((k, i) => {
      const last = chats[k][chats[k].length - 1];
      if (last) items.push({ id: 'c' + i, title: 'New message', description: last.text.slice(0, 56), time: 'recent' });
    });
    if (items.length === 0) items.push({ id: 'sys', title: 'Welcome to Campus Bubble', description: 'Your feed and communities are ready.', time: 'today' });
    return items;
  });

  const dismiss = (id: string) => {
    setNotifs(n => n.filter(x => x.id !== id));
    toast({ title: 'Notification dismissed' });
  };

  return (
    <div className="max-w-2xl mx-auto pb-16">
      <BubbleBackground intensity={5} />
      <div className="mb-7">
        <h1 className="text-4xl font-extrabold tracking-[-1.8px]">Notifications</h1>
        <p className="text-on-surface-variant">Activity from your bubbles</p>
      </div>

      <div className="space-y-1">
        {notifs.length === 0 && <GlassCard className="text-center py-8">All caught up. 🫧</GlassCard>}
        {notifs.map(n => (
          <NotificationBubble key={n.id} id={n.id} title={n.title} description={n.description} time={n.time} onDismiss={dismiss} />
        ))}
      </div>
    </div>
  );
};

export default NotificationsPage;
