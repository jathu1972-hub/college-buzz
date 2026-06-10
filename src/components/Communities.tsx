import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowLeft, Users, Send } from 'lucide-react';
import { CommunityPost, User, Community } from '@/types';
import { getCommunityName } from '@/data/students';
import { useToast } from '@/hooks/use-toast';

// Bubble OS (logic preserved)
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { BubbleBackground } from '@/components/ui/BubbleBackground';

interface CommunitiesProps {
  user: User;
}

const Communities: React.FC<CommunitiesProps> = ({ user }) => {
  const [communities, setCommunities] = useState<{[key: string]: CommunityPost[]}>({});
  const [activeCommunity, setActiveCommunity] = useState<string | null>(null);
  const [postText, setPostText] = useState('');
  const { toast } = useToast();

  const defaultCommunities = [
    'Visual Communication 2025',
    'Computer Science 2026', 
    'Commerce 2025',
    'General Studies 2024',
    'Arts & Science 2025'
  ];

  const userCommunity = getCommunityName(user.roll, user.batch);

  useEffect(() => {
    const savedCommunities = localStorage.getItem('collegebuzz_communities');
    if (savedCommunities) {
      setCommunities(JSON.parse(savedCommunities));
    } else {
      // Initialize with empty arrays for each community
      const initialCommunities: {[key: string]: CommunityPost[]} = {};
      defaultCommunities.forEach(community => {
        initialCommunities[community] = [];
      });
      setCommunities(initialCommunities);
    }
  }, []);

  const saveCommunities = (newCommunities: {[key: string]: CommunityPost[]}) => {
    localStorage.setItem('collegebuzz_communities', JSON.stringify(newCommunities));
    setCommunities(newCommunities);
  };

  const openCommunity = (communityName: string) => {
    setActiveCommunity(communityName);
  };

  const backToList = () => {
    setActiveCommunity(null);
  };

  const createCommunityPost = () => {
    if (!postText.trim() || !activeCommunity) {
      toast({
        title: "Empty post",
        description: "Please write something to share",
        variant: "destructive"
      });
      return;
    }

    const newPost: CommunityPost = {
      id: Date.now().toString(),
      user: user.name,
      text: postText,
      timestamp: new Date().toISOString(),
      community: activeCommunity
    };

    const updatedCommunities = {
      ...communities,
      [activeCommunity]: [newPost, ...(communities[activeCommunity] || [])]
    };

    saveCommunities(updatedCommunities);
    setPostText('');
    
    toast({
      title: "Posted to community! 🎯",
      description: `Your post was shared in ${activeCommunity}`,
    });
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    return `${days}d`;
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const getCommunityStats = (communityName: string) => {
    const posts = communities[communityName] || [];
    const memberCount = Math.floor(Math.random() * 50) + 10; // Simulated member count
    return { posts: posts.length, members: memberCount };
  };

  if (activeCommunity) {
    const posts = communities[activeCommunity] || [];
    
    return (
      <div className="max-w-2xl mx-auto pb-10">
        <BubbleBackground intensity={2} />
        <GlassCard className="mb-6">
          <div className="flex items-center gap-4">
            <button onClick={backToList} className="p-2 -ml-2 rounded-full hover:bg-white/5"><ArrowLeft className="w-5 h-5" /></button>
            <div className="flex-1">
              <div className="text-xl font-bold tracking-tight">{activeCommunity}</div>
              <div className="text-sm text-on-surface-variant">{posts.length} posts • {getCommunityStats(activeCommunity).members} members</div>
            </div>
            {activeCommunity === userCommunity && <div className="text-xs px-4 py-1 bg-primary-container text-on-primary-container rounded-full">Your bubble</div>}
          </div>
        </GlassCard>

        <GlassCard className="mb-6 p-5">
          <div className="flex gap-3 mb-4">
            <Avatar><AvatarFallback className="bg-primary-container text-on-primary-container">{getInitials(user.name)}</AvatarFallback></Avatar>
            <div className="text-sm pt-1">Posting to <span className="font-medium">{activeCommunity}</span></div>
          </div>
          <Textarea value={postText} onChange={e=>setPostText(e.target.value)} placeholder="Share something with your community..." className="w-full bg-transparent border border-white/10 rounded-2xl p-4 min-h-[92px] text-[15px]" />
          <div className="flex justify-end mt-3"><GlassButton onClick={createCommunityPost}><Send className="w-4 h-4"/> Post</GlassButton></div>
        </GlassCard>

        <div className="space-y-4">
          {posts.length === 0 && <GlassCard className="text-center py-10 text-on-surface-variant">No posts here yet. Be the first.</GlassCard>}
          {posts.map(p => (
            <GlassCard key={p.id} className="p-5">
              <div className="flex gap-3 mb-2">
                <Avatar className="w-7 h-7"><AvatarFallback className="text-xs">{getInitials(p.user)}</AvatarFallback></Avatar>
                <div><span className="font-medium">{p.user}</span> <span className="text-xs text-on-surface-variant ml-1.5">{formatTimestamp(p.timestamp)}</span></div>
              </div>
              <p className="text-[15px] leading-snug">{p.text}</p>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // List view - communities_center glass grid style
  return (
    <div className="max-w-5xl mx-auto pb-10">
      <BubbleBackground intensity={4} />
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold tracking-[-1.6px]">Campus Communities</h1>
        <p className="text-on-surface-variant mt-1">Find your bubble, ignite your passion.</p>
      </div>

      <div className="flex gap-3 mb-6">
        <div className="bg-primary-container text-on-primary-container px-6 py-2 rounded-full text-sm font-medium">Discover</div>
        <div className="glass-pill px-6 py-2 text-sm text-on-surface-variant">My Clubs</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {defaultCommunities.map((community, idx) => {
          const stats = getCommunityStats(community);
          const isMine = community === userCommunity;
          return (
            <GlassCard 
              key={idx} 
              onClick={() => openCommunity(community)} 
              className="p-0 overflow-hidden cursor-pointer group"
            >
              <div className="h-40 bg-gradient-to-br from-primary-container/70 to-surface-container relative">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_0.6px,transparent_1px)] bg-[length:3px_3px]" />
                {isMine && <div className="absolute top-3 right-3 px-3 py-0.5 text-[10px] tracking-widest bg-white/90 text-black rounded-full font-bold">YOUR BUBBLE</div>}
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-bold text-xl tracking-tight group-hover:text-primary transition">{community}</div>
                    <div className="text-sm text-on-surface-variant mt-1">{stats.members} members • {stats.posts} posts</div>
                  </div>
                  <Users className="text-primary mt-1" />
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};

export default Communities;