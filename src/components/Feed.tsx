import React, { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Heart, MessageCircle, Send, MoreHorizontal, Share2 } from 'lucide-react';
import { Post, Comment, User } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { studentsData } from '@/data/students';

// Premium Campus UI only (logic 100% preserved from original)
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassInput } from '@/components/ui/GlassInput';

interface FeedProps {
  user: User;
}

const Feed: React.FC<FeedProps> = ({ user }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [postText, setPostText] = useState('');
  const [commentTexts, setCommentTexts] = useState<{[key: string]: string}>({});
  const { toast } = useToast();

  // Real students for stories - from existing data
  const otherStudents = studentsData.filter(s => s.roll_no !== user.roll);

  useEffect(() => {
    const savedPosts = localStorage.getItem('collegebuzz_posts');
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    }
  }, []);

  const savePosts = (newPosts: Post[]) => {
    localStorage.setItem('collegebuzz_posts', JSON.stringify(newPosts));
    setPosts(newPosts);
  };

  const createPost = () => {
    if (!postText.trim()) {
      toast({
        title: "Empty post",
        description: "Please write something to share",
        variant: "destructive"
      });
      return;
    }

    const newPost: Post = {
      id: Date.now().toString(),
      user: user.name,
      text: postText,
      timestamp: new Date().toISOString(),
      likes: 0,
      comments: [],
      likedBy: []
    };

    const updatedPosts = [newPost, ...posts];
    savePosts(updatedPosts);
    setPostText('');
    
    toast({
      title: "Posted! 🚀",
      description: "Your post has been shared with the community",
    });
  };

  const likePost = (postId: string) => {
    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        const hasLiked = post.likedBy.includes(user.name);
        return {
          ...post,
          likes: hasLiked ? post.likes - 1 : post.likes + 1,
          likedBy: hasLiked 
            ? post.likedBy.filter(name => name !== user.name)
            : [...post.likedBy, user.name]
        };
      }
      return post;
    });
    savePosts(updatedPosts);
  };

  const addComment = (postId: string) => {
    const commentText = commentTexts[postId];
    if (!commentText?.trim()) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      user: user.name,
      text: commentText,
      timestamp: new Date().toISOString()
    };

    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: [...post.comments, newComment]
        };
      }
      return post;
    });

    savePosts(updatedPosts);
    setCommentTexts(prev => ({ ...prev, [postId]: '' }));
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

  // Make posts live across tabs (improves realtime without changing storage logic)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'collegebuzz_posts') {
        const updated = e.newValue ? JSON.parse(e.newValue) : [];
        setPosts(updated);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <div className="max-w-2xl mx-auto pb-24 px-4">
      {/* Premium floating header - Apple inspired but campus unique */}
      <div className="sticky top-4 z-50 mb-8">
        <div className="glass-card flex items-center gap-4 px-5 h-16 shadow-lg">
          <div className="flex-1 flex items-center gap-3">
            <div className="w-8 h-8 rounded-2xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center text-white text-sm font-bold">CB</div>
            <input 
              className="bg-transparent flex-1 text-base placeholder:text-text-muted/60 outline-none"
              placeholder="Search campus life..." 
            />
          </div>
          <button 
            onClick={() => window.location.href = '/notifications'} 
            className="w-11 h-11 rounded-2xl glass flex items-center justify-center relative active:scale-95 transition"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="absolute top-3 right-3 w-2 h-2 bg-accent rounded-full ring-2 ring-white" />
          </button>
          <button 
            onClick={() => window.location.href = '/profile'} 
            className="w-11 h-11 rounded-2xl overflow-hidden ring-2 ring-white/30 active:scale-95 transition"
          >
            <div className="w-full h-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-sm font-bold">
              {getInitials(user.name)}
            </div>
          </button>
        </div>
      </div>

      {/* Dynamic Stories - real students, premium glass rings */}
      <div className="mb-8">
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1 hide-scrollbar">
          {otherStudents.slice(0, 6).map((student, idx) => (
            <div 
              key={idx} 
              className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer active:scale-95 transition"
              onClick={() => window.location.href = `/profile?user=${student.roll_no}`}
            >
              <div className="story-ring">
                <div className="story-ring-inner">
                  <div className="w-full h-full bg-gradient-to-br from-primary-light to-accent flex items-center justify-center text-white text-sm font-semibold">
                    {student.student_name.split(' ').map(n => n[0]).join('').slice(0,2)}
                  </div>
                </div>
              </div>
              <span className="text-xs text-text-muted font-medium truncate w-16 text-center">
                {student.student_name.split(' ')[0]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Create Post - premium glass with liquid feel */}
      <div className="glass-card p-6 mb-8">
        <div className="flex items-start gap-4">
          <div 
            onClick={() => window.location.href = '/profile'}
            className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex-shrink-0 flex items-center justify-center text-white font-bold text-lg cursor-pointer active:scale-95 transition"
          >
            {getInitials(user.name)}
          </div>
          <div className="flex-1">
            <div className="font-semibold text-lg mb-1">{user.name}</div>
            <div className="text-sm text-text-muted mb-4">{user.department} • {user.batch}</div>
            
            <Textarea
              placeholder="What's happening on campus today?"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              className="min-h-[90px] resize-y bg-white/30 border border-white/40 rounded-2xl p-4 text-[15px] placeholder:text-text-muted/60 focus:bg-white/50 focus:border-primary/30 mb-4"
            />
            
            <div className="flex justify-between items-center">
              <div className="flex gap-3 text-text-muted">
                {/* Future: attach icons - kept minimal for now */}
              </div>
              <GlassButton 
                onClick={createPost} 
                disabled={!postText.trim()}
                className="px-8"
              >
                <Send className="w-4 h-4 mr-2" />
                Share
              </GlassButton>
            </div>
          </div>
        </div>
      </div>

      {/* Posts Feed - beautiful glass cards with premium interactions */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-6xl mb-4">🫧</div>
            <h3 className="text-xl font-semibold mb-2">No posts yet</h3>
            <p className="text-text-muted">Be the first to share something with your campus.</p>
          </div>
        ) : (
          posts.map((post, index) => {
            const liked = post.likedBy.includes(user.name);
            return (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.03, 0.3) }}
                className="post-glass"
              >
                {/* Post Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    onClick={() => window.location.href = `/profile?user=${post.user}`} 
                    className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary/80 to-accent/70 flex items-center justify-center text-white font-semibold cursor-pointer active:scale-95 transition"
                  >
                    {getInitials(post.user)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[15px]">{post.user}</div>
                    <div className="text-xs text-text-muted">{formatTimestamp(post.timestamp)}</div>
                  </div>
                  <button className="text-text-muted hover:text-text-primary p-2 -mr-2">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>

                {/* Content */}
                <div className="text-[15px] leading-relaxed mb-5 whitespace-pre-wrap">{post.text}</div>

                {/* Actions - premium with spring */}
                <div className="flex items-center gap-2 -mx-1">
                  <button
                    onClick={() => likePost(post.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-medium transition active:scale-95 ${liked ? 'text-red-500 bg-red-500/10' : 'text-text-muted hover:bg-white/40'}`}
                  >
                    <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
                    <span>{post.likes}</span>
                  </button>
                  
                  <button className="flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-medium text-text-muted hover:bg-white/40 active:scale-95 transition">
                    <MessageCircle className="w-5 h-5" />
                    <span>{post.comments.length}</span>
                  </button>

                  <div className="flex-1" />

                  <button className="p-2 text-text-muted hover:text-text-primary active:scale-95 transition">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Comments - clean and premium */}
                {post.comments.length > 0 && (
                  <div className="mt-5 pt-5 border-t border-white/20 space-y-3">
                    {post.comments.slice(0, 3).map((comment, cIdx) => (
                      <div key={cIdx} className="flex gap-3 text-sm">
                        <div className="w-7 h-7 rounded-xl bg-white/40 flex-shrink-0 flex items-center justify-center text-[10px] font-medium mt-0.5">
                          {getInitials(comment.user)}
                        </div>
                        <div>
                          <span className="font-medium">{comment.user}</span>{' '}
                          <span className="text-text-secondary">{comment.text}</span>
                        </div>
                      </div>
                    ))}
                    {post.comments.length > 3 && (
                      <div className="text-xs text-text-muted pl-10">View all {post.comments.length} comments</div>
                    )}
                  </div>
                )}

                {/* Add comment - premium input */}
                <div className="mt-5 pt-5 border-t border-white/20 flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary/70 to-accent/60 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold mt-1">
                    {getInitials(user.name)}
                  </div>
                  <div className="flex-1 flex gap-2">
                    <input
                      placeholder="Write a comment..."
                      value={commentTexts[post.id] || ''}
                      onChange={(e) => setCommentTexts(prev => ({ ...prev, [post.id]: e.target.value }))}
                      onKeyDown={(e) => e.key === 'Enter' && addComment(post.id)}
                      className="flex-1 bg-white/30 border border-white/30 rounded-2xl px-4 py-2.5 text-sm placeholder:text-text-muted/60 focus:bg-white/50 focus:outline-none focus:border-primary/30"
                    />
                    <GlassButton 
                      size="sm" 
                      onClick={() => addComment(post.id)}
                      disabled={!commentTexts[post.id]?.trim()}
                    >
                      <Send className="w-4 h-4" />
                    </GlassButton>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Feed;