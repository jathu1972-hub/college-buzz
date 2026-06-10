// Type definitions for College Buzz

export interface User {
  roll: string;
  name: string;
  pass: string;
  batch: string;
  department: string;
}

export interface Post {
  id: string;
  user: string;
  text: string;
  timestamp: string;
  likes: number;
  comments: Comment[];
  likedBy: string[];
}

export interface Comment {
  id: string;
  user: string;
  text: string;
  timestamp: string;
}

export interface CommunityPost {
  id: string;
  user: string;
  text: string;
  timestamp: string;
  community: string;
}

export interface ChatMessage {
  id: string;
  from: string;
  to: string;
  text: string;
  timestamp: string;
  seen: boolean;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  members: string[];
  posts: CommunityPost[];
}