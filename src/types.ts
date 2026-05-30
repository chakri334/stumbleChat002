export interface UserProfile {
  id: string;
  nickname: string;
  avatar: string; // Emoji or seed
  interests: string[];
  status: 'idle' | 'matching' | 'chatting';
  matchedWith: string | null;
  mood?: string;
  moodColor?: string;
  isLoggedIn?: boolean;
  email?: string;
  authMethod?: 'google' | 'guest';
  gender?: 'male' | 'female';
  interestedIn?: 'male' | 'female' | 'both';
  latitude?: number;
  longitude?: number;
  calculatedDistance?: number;
  bio?: string;
  images?: string[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  type: 'text' | 'system' | 'typing-start' | 'typing-stop';
}

export interface MoodPost {
  id: string;
  userId: string;
  nickname: string;
  avatar: string;
  text: string;
  tags: string[];
  color: string;
  createdAt: number;
}

export interface RoomInfo {
  id: string;
  name: string;
  description: string;
  onlineCount: number;
}
