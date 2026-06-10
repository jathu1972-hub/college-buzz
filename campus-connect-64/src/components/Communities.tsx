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
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        {/* Community Header */}
        <Card className="buzz-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={backToList}
                className="hover:bg-primary/10"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="flex-1">
                <h2 className="text-xl font-bold">{activeCommunity}</h2>
                <p className="text-muted-foreground text-sm">
                  {getCommunityStats(activeCommunity).members} members • {posts.length} posts
                </p>
              </div>
              {activeCommunity === userCommunity && (
                <Badge className="buzz-gradient text-primary-foreground">Your Community</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Create Community Post */}
        <Card className="buzz-card">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center space-x-3">
              <Avatar>
                <AvatarFallback className="buzz-gradient text-primary-foreground font-semibold">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-sm text-muted-foreground">Posting to {activeCommunity}</p>
              </div>
            </div>
            
            <Textarea
              placeholder="Share something with your community..."
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              className="min-h-[100px] resize-none"
            />
            
            <div className="flex justify-end">
              <Button 
                onClick={createCommunityPost}
                className="buzz-gradient hover:opacity-90 transition-opacity"
              >
                <Send className="w-4 h-4 mr-2" />
                Post
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Community Posts */}
        <div className="space-y-4">
          {posts.length === 0 ? (
            <Card className="buzz-card text-center p-8">
              <p className="text-muted-foreground">No posts in this community yet. Be the first! 🚀</p>
            </Card>
          ) : (
            posts.map(post => (
              <Card key={post.id} className="buzz-card">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <Avatar>
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-buzz-blue/20 text-primary font-semibold">
                        {getInitials(post.user)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{post.user}</p>
                      <p className="text-sm text-muted-foreground">{formatTimestamp(post.timestamp)}</p>
                    </div>
                  </div>
                  <p className="leading-relaxed">{post.text}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <Card className="buzz-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-6 h-6 text-primary" />
            <span>Communities</span>
          </CardTitle>
        </CardHeader>
      </Card>

      <div className="grid gap-4">
        {defaultCommunities.map(community => {
          const stats = getCommunityStats(community);
          const isUserCommunity = community === userCommunity;
          
          return (
            <Card 
              key={community} 
              className="buzz-card cursor-pointer hover:shadow-md transition-all duration-200 hover:-translate-y-1"
              onClick={() => openCommunity(community)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold text-lg">{community}</h3>
                      {isUserCommunity && (
                        <Badge className="buzz-gradient text-primary-foreground text-xs">
                          Your Community
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {stats.members} members • {stats.posts} posts
                    </p>
                  </div>
                  
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-buzz-blue/20 flex items-center justify-center">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Communities;