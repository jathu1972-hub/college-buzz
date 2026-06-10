import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Heart, MessageCircle, Send } from 'lucide-react';
import { Post, Comment, User } from '@/types';
import { useToast } from '@/hooks/use-toast';

interface FeedProps {
  user: User;
}

const Feed: React.FC<FeedProps> = ({ user }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [postText, setPostText] = useState('');
  const [commentTexts, setCommentTexts] = useState<{[key: string]: string}>({});
  const { toast } = useToast();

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

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      {/* Create Post */}
      <Card className="buzz-card">
        <CardHeader className="pb-3">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarFallback className="buzz-gradient text-primary-foreground font-semibold">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.department} • {user.batch}</p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <Textarea
            placeholder="What's happening in college today?"
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            className="min-h-[100px] resize-none"
          />
          <div className="flex justify-end">
            <Button 
              onClick={createPost}
              className="buzz-gradient hover:opacity-90 transition-opacity"
            >
              <Send className="w-4 h-4 mr-2" />
              Post
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Posts Feed */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <Card className="buzz-card text-center p-8">
            <p className="text-muted-foreground">No posts yet. Be the first to share something! 🎉</p>
          </Card>
        ) : (
          posts.map(post => (
            <Card key={post.id} className="buzz-card">
              <CardContent className="p-6">
                {/* Post Header */}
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

                {/* Post Content */}
                <p className="mb-4 leading-relaxed">{post.text}</p>

                {/* Post Actions */}
                <div className="flex items-center space-x-4 mb-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => likePost(post.id)}
                    className={`transition-colors ${
                      post.likedBy.includes(user.name) 
                        ? 'text-red-500 hover:text-red-600' 
                        : 'hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 mr-1 ${post.likedBy.includes(user.name) ? 'fill-current' : ''}`} />
                    {post.likes}
                  </Button>
                  
                  <Button variant="ghost" size="sm" className="hover:text-buzz-blue">
                    <MessageCircle className="w-4 h-4 mr-1" />
                    {post.comments.length}
                  </Button>
                </div>

                {/* Comments */}
                {post.comments.length > 0 && (
                  <div className="space-y-3 mb-4 pl-4 border-l-2 border-muted">
                    {post.comments.map(comment => (
                      <div key={comment.id} className="flex items-start space-x-2">
                        <Avatar className="w-6 h-6">
                          <AvatarFallback className="text-xs bg-muted">
                            {getInitials(comment.user)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">
                            <span className="font-medium">{comment.user}</span>{' '}
                            <span className="text-muted-foreground text-xs">
                              {formatTimestamp(comment.timestamp)}
                            </span>
                          </p>
                          <p className="text-sm text-muted-foreground">{comment.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Comment */}
                <div className="flex space-x-2">
                  <Input
                    placeholder="Write a comment..."
                    value={commentTexts[post.id] || ''}
                    onChange={(e) => setCommentTexts(prev => ({ ...prev, [post.id]: e.target.value }))}
                    onKeyPress={(e) => e.key === 'Enter' && addComment(post.id)}
                    className="flex-1"
                  />
                  <Button 
                    size="sm"
                    onClick={() => addComment(post.id)}
                    className="buzz-gradient"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default Feed;