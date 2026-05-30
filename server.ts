import express from "express";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import path from "path";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from "url";
import { UserProfile, ChatMessage, MoodPost, RoomInfo } from "./src/types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = 3000;

// In-Memory Database / State Engine
const initialSimulatedUsers = [
  {
    id: "sim-1",
    profile: {
      id: "sim-1",
      nickname: "JazzPanda",
      avatar: "🐼",
      interests: ["Music", "Coffee", "Lo-fi"],
      status: "idle",
      matchedWith: null,
      email: "jazzpanda@gmail.com",
      authMethod: "google",
      isLoggedIn: true,
      gender: "male",
      interestedIn: "female",
      latitude: 37.7749,
      longitude: -122.4194,
      bio: "Lover of jazz chords, cold brews, and nighttime programming sessions. Let's find some chill beats!",
      images: ["🐼", "☕", "🎷", "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=85&auto=format&fit=crop"]
    },
    lastSeen: Date.now() + 1000000000,
    inbox: [],
    currentRoomId: null
  },
  {
    id: "sim-2",
    profile: {
      id: "sim-2",
      nickname: "LeonGamer",
      avatar: "🎮",
      interests: ["Gaming", "Anime", "Coffee"],
      status: "idle",
      matchedWith: null,
      email: "leon.gamer@gmail.com",
      authMethod: "google",
      isLoggedIn: true,
      gender: "male",
      interestedIn: "female",
      latitude: 37.7810,
      longitude: -122.4110,
      bio: "Competitive gamer looking to talk about new releases, anime, and RPG strategies. Let's queue up!",
      images: ["🎮", "👾", "🔥", "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&q=85&auto=format&fit=crop"]
    },
    lastSeen: Date.now() + 1000000000,
    inbox: [],
    currentRoomId: null
  },
  {
    id: "sim-3",
    profile: {
      id: "sim-3",
      nickname: "ZenCoder",
      avatar: "👽",
      interests: ["Coding", "Tech", "Music"],
      status: "idle",
      matchedWith: null,
      email: "zencoder@gmail.com",
      authMethod: "google",
      isLoggedIn: true,
      gender: "male",
      interestedIn: "male",
      latitude: 37.7610,
      longitude: -122.4410,
      bio: "Sipping high-caffeine tea while writing recursive algorithms. Let's talk tech, aliens, and electronic music.",
      images: ["👽", "💻", "⚡", "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=400&q=85&auto=format&fit=crop"]
    },
    lastSeen: Date.now() + 1000000000,
    inbox: [],
    currentRoomId: null
  },
  {
    id: "sim-4",
    profile: {
      id: "sim-4",
      nickname: "Artisanal",
      avatar: "🎨",
      interests: ["Art", "Coffee", "Books"],
      status: "idle",
      matchedWith: null,
      email: "artisanal@gmail.com",
      authMethod: "google",
      isLoggedIn: true,
      gender: "female",
      interestedIn: "male",
      latitude: 37.7550,
      longitude: -122.4605,
      bio: "Local oil painter and specialty coffee enthusiast. I spend my weekends in galleries and quiet indie bookstores.",
      images: ["🎨", "🖌️", "🌻", "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&q=85&auto=format&fit=crop"]
    },
    lastSeen: Date.now() + 1000000000,
    inbox: [],
    currentRoomId: null
  },
  {
    id: "sim-5",
    profile: {
      id: "sim-5",
      nickname: "LofiNerd",
      avatar: "🎧",
      interests: ["Music", "Lo-fi", "Chill"],
      status: "idle",
      matchedWith: null,
      email: "lofi.nerd@gmail.com",
      authMethod: "google",
      isLoggedIn: true,
      gender: "female",
      interestedIn: "male",
      latitude: 37.7920,
      longitude: -122.3980,
      bio: "Curating bedroom lofi playlists and chasing the ultimate chill atmosphere. Hit me up for some cozy recs.",
      images: ["🎧", "💤", "🍕", "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&q=85&auto=format&fit=crop"]
    },
    lastSeen: Date.now() + 1000000000,
    inbox: [],
    currentRoomId: null
  },
  {
    id: "sim-6",
    profile: {
      id: "sim-6",
      nickname: "SophiaReads",
      avatar: "📚",
      interests: ["Books", "Lo-fi", "Coffee"],
      status: "idle",
      matchedWith: null,
      email: "sophia.reads@gmail.com",
      authMethod: "google",
      isLoggedIn: true,
      gender: "female",
      interestedIn: "male",
      latitude: 37.7680,
      longitude: -122.4350,
      bio: "Avid reader, cat mom, and coffee lover. Let's discuss our favorite literature or share chill book recommendations.",
      images: ["📚", "🐈", "☕", "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?w=400&q=85&auto=format&fit=crop"]
    },
    lastSeen: Date.now() + 1000000000,
    inbox: [],
    currentRoomId: null
  },
  {
    id: "sim-7",
    profile: {
      id: "sim-7",
      nickname: "CyberGirl",
      avatar: "👩‍💻",
      interests: ["Coding", "Gaming", "Anime"],
      status: "idle",
      matchedWith: null,
      email: "cybergirl@gmail.com",
      authMethod: "google",
      isLoggedIn: true,
      gender: "female",
      interestedIn: "male",
      latitude: 37.7795,
      longitude: -122.4220,
      bio: "Full-stack web software engineer by day, anime enthusiast and casual cozy gamer by night! Let's hack together.",
      images: ["👩‍💻", "🦄", "🍥", "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&q=85&auto=format&fit=crop"]
    },
    lastSeen: Date.now() + 1000000000,
    inbox: [],
    currentRoomId: null
  },
  {
    id: "sim-8",
    profile: {
      id: "sim-8",
      nickname: "RayGamer",
      avatar: "🕹️",
      interests: ["Gaming", "Anime", "Music"],
      status: "idle",
      matchedWith: null,
      email: "ray.gamer@gmail.com",
      authMethod: "google",
      isLoggedIn: true,
      gender: "male",
      interestedIn: "male",
      latitude: 37.7830,
      longitude: -122.4050,
      bio: "Retro enthusiast who loves high-scores, electric guitars, and chiptune beats. Ping me for gamer talk!",
      images: ["🕹️", "🎸", "💫", "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=400&q=85&auto=format&fit=crop"]
    },
    lastSeen: Date.now() + 1000000000,
    inbox: [],
    currentRoomId: null
  },
  {
    id: "sim-9",
    profile: {
      id: "sim-9",
      nickname: "ChloeArtist",
      avatar: "🎨",
      interests: ["Art", "Music", "Films"],
      status: "idle",
      matchedWith: null,
      email: "chloe.artist@gmail.com",
      authMethod: "google",
      isLoggedIn: true,
      gender: "female",
      interestedIn: "both",
      latitude: 37.7410,
      longitude: -122.4280,
      bio: "Freelance graphic illustrator passionate about neon colors, indie soundscapes, and obscure French cinema.",
      images: ["🎨", "🌟", "🎬", "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=400&q=85&auto=format&fit=crop"]
    },
    lastSeen: Date.now() + 1000000000,
    inbox: [],
    currentRoomId: null
  }
];

const activeUsers = new Map<string, { 
  ws?: WebSocket; 
  profile: UserProfile; 
  lastSeen: number; 
  inbox: any[]; 
  currentRoomId: string | null; 
}>(initialSimulatedUsers.map(u => [u.id, u as any]));

// Programmatically generate 100 extra simulated users at wider ranges of expanding distances
const extraFirstNames = [
  "Oliver", "Emma", "Liam", "Sophia", "Noah", "Olivia", "James", "Ava", "William", "Isabella",
  "Benjamin", "Mia", "Lucas", "Charlotte", "Henry", "Amelia", "Alexander", "Evelyn", "Michael", "Harper",
  "Elijah", "Evelyn", "Daniel", "Abigail", "Matthew", "Emily", "Aiden", "Elizabeth", "Jackson", "Sofia",
  "David", "Avery", "Wyatt", "Ella", "Carter", "Madison", "Jayden", "Scarlett", "John", "Grace"
];
const extraSuffixes = [
  "Techie", "Painter", "Racer", "Baker", "Chef", "Vibe", "Sonic", "Byte", "Pixel", "Nomad",
  "Sky", "Echo", "Lover", "Soul", "Beat", "Wave", "Flow", "Neon", "Panda", "Fox"
];
const extraAvatars = ["🐼", "🦊", "🦁", "🐰", "🐨", "🐯", "🐵", "🐙", "🐳", "🦄", "☕", "🍕", "🎮", "🎸", "🎧", "📷", "🎨", "🚀"];
const extraInterests = ["Music", "Coffee", "Lo-fi", "Gaming", "Anime", "Art", "Books", "Coding", "Films", "Sports", "Nature", "Travel", "Food", "Design", "Skating"];
const photoPresets = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&q=80&auto=format&fit=crop"
];

for (let i = 1; i <= 100; i++) {
  const gender = Math.random() > 0.5 ? "male" : "female";
  const interestedIn = Math.random() > 0.6 ? (gender === "male" ? "female" : "male") : (Math.random() > 0.5 ? "both" : gender);
  const nickname = `${extraFirstNames[Math.floor(Math.random() * extraFirstNames.length)]}${extraSuffixes[Math.floor(Math.random() * extraSuffixes.length)]}-${i}`;
  const avatar = extraAvatars[Math.floor(Math.random() * extraAvatars.length)];
  const shuffledInterests = [...extraInterests].sort(() => 0.5 - Math.random()).slice(0, 3);
  
  // Distribute distances from close to very far
  // SF is at 37.7749, -122.4194
  let latOffset = 0;
  let lonOffset = 0;
  if (i <= 15) {
    // 0.5 - 5km offset
    latOffset = (Math.random() - 0.5) * 0.05;
    lonOffset = (Math.random() - 0.5) * 0.05;
  } else if (i <= 35) {
    // 5 - 50km offset
    latOffset = (Math.random() - 0.5) * 0.5;
    lonOffset = (Math.random() - 0.5) * 0.5;
  } else if (i <= 60) {
    // 50 - 500km offset
    latOffset = (Math.random() - 0.5) * 5;
    lonOffset = (Math.random() - 0.5) * 5;
  } else if (i <= 80) {
    // 500 - 3000km offset
    latOffset = (Math.random() - 0.5) * 30;
    lonOffset = (Math.random() - 0.5) * 30;
  } else {
    // Global offset (3000km - 15000+km offset)
    latOffset = (Math.random() - 0.5) * 120;
    lonOffset = (Math.random() - 0.5) * 120;
  }
  
  const latitude = 37.7749 + latOffset;
  const longitude = -122.4194 + lonOffset;
  
  const images = Math.random() > 0.3 
    ? [photoPresets[Math.floor(Math.random() * photoPresets.length)]]
    : [avatar];
    
  const simUserProfile = {
    id: `sim-gen-${i}`,
    nickname,
    avatar,
    interests: shuffledInterests,
    status: Math.random() > 0.4 ? "idle" : (Math.random() > 0.5 ? "matching" : "chatting"),
    matchedWith: null,
    email: `${nickname.toLowerCase()}@example.com`,
    authMethod: "guest",
    isLoggedIn: true,
    gender,
    interestedIn,
    latitude,
    longitude,
    bio: `Hey there! I am a ${shuffledInterests[0]} lover and freelance ${shuffledInterests[1]} hobbyist. Let's talk about anything ${shuffledInterests[2]} related!`,
    images
  };
  
  activeUsers.set(`sim-gen-${i}`, {
    profile: simUserProfile as any,
    lastSeen: Date.now() + 1000000000,
    inbox: [],
    currentRoomId: null
  });
}
const matchingQueue: string[] = []; // User IDs in queue
const moodPosts: MoodPost[] = [];

// Room membership directory (roomId -> Set of userIds)
const roomMembers = new Map<string, Set<string>>([
  ["#general", new Set()],
  ["#gaming", new Set()],
  ["#music", new Set()],
  ["#coding", new Set()],
]);

const initialRooms: RoomInfo[] = [
  { id: "#general", name: "General Chill Zone", description: "Default lobby to chat about anything and everything.", onlineCount: 0 },
  { id: "#gaming", name: "Gamer Hub", description: "PC, console, indie games, or cooperative matchmaking.", onlineCount: 0 },
  { id: "#music", name: "Lo-Fi Beats & Music", description: "Share current jams, playlists, or production ideas.", onlineCount: 0 },
  { id: "#coding", name: "Tech & Coding Lounge", description: "Chat about side-projects, design, or solve bug issues.", onlineCount: 0 },
];

// Dispatch notification to user favoring active WS with HTTP Polling inbox backup
function notifyUser(userId: string, event: any) {
  const userRecord = activeUsers.get(userId);
  if (!userRecord) return;

  if (userRecord.ws && userRecord.ws.readyState === WebSocket.OPEN) {
    try {
      userRecord.ws.send(JSON.stringify(event));
      return; // Successfully sent over active WS, do not duplicate in polling queue
    } catch (e) {
      console.warn(`WebSocket direct delivery failed to ${userId}, buffering in inbox:`, e);
    }
  }

  // Queue event for the user to pick up on their next polling sync call
  userRecord.inbox.push(event);
}

// Helper to broadcast to specific lists
function broadcastToAll(data: any) {
  for (const userId of activeUsers.keys()) {
    notifyUser(userId, data);
  }
}

function broadcastMatchStats() {
  const onlineCount = activeUsers.size;
  const inQueueCount = matchingQueue.length;
  
  // Calculate active chat pairs
  let dynamicChatCount = 0;
  for (const client of activeUsers.values()) {
    if (client.profile.status === "chatting") {
      dynamicChatCount++;
    }
  }
  const chattingCount = Math.floor(dynamicChatCount / 2);

  broadcastToAll({
    type: "stats-update",
    onlineCount,
    inQueueCount,
    chattingCount,
  });
}

function broadcastRoomsStatus() {
  const roomsWithStats = initialRooms.map((room) => ({
    ...room,
    onlineCount: roomMembers.get(room.id)?.size || 0,
  }));
  broadcastToAll({
    type: "rooms-update",
    rooms: roomsWithStats,
  });
}

// Logic to parse and search matchmaking pairs
function performMatchmaking() {
  if (matchingQueue.length < 2) return;

  // Walk through the queue starting from oldest entries
  for (let i = 0; i < matchingQueue.length; i++) {
    const userIdA = matchingQueue[i];
    const userA = activeUsers.get(userIdA);
    if (!userA) continue;

    // Try to find a match for A
    let matchedIndex = -1;
    let matchedUserIdB = "";

    // Step A: Try to match with shared interests
    for (let j = i + 1; j < matchingQueue.length; j++) {
      const userIdB = matchingQueue[j];
      const userB = activeUsers.get(userIdB);
      if (!userB) continue;

      // Compare interests (case-insensitive intersection)
      const interestsA = userA.profile.interests.map(t => t.toLowerCase().trim());
      const interestsB = userB.profile.interests.map(t => t.toLowerCase().trim());
      
      const hasSharedInterest = interestsA.some(interest => 
        interest && interestsB.includes(interest)
      );

      if (hasSharedInterest) {
        matchedIndex = j;
        matchedUserIdB = userIdB;
        break;
      }
    }

    // Step B: If no interest match, grab the next available client (A matches with next in queue)
    if (matchedIndex === -1 && i + 1 < matchingQueue.length) {
      matchedIndex = i + 1;
      matchedUserIdB = matchingQueue[i + 1];
    }

    if (matchedIndex !== -1 && matchedUserIdB) {
      // SUCCESS! Match A and B
      const userB = activeUsers.get(matchedUserIdB);
      if (userB) {
        // Remove both from matching queue
        matchingQueue.splice(matchedIndex, 1);
        matchingQueue.splice(i, 1);
        // Step back index i to adjust for removal
        i--;

        // Update profiles to Chatting
        userA.profile.status = "chatting";
        userA.profile.matchedWith = matchedUserIdB;

        userB.profile.status = "chatting";
        userB.profile.matchedWith = userIdA;

        // Send confirmation events via notifyUser which supports both WS and fallback syncs
        notifyUser(userIdA, {
          type: "match-success",
          partner: {
            id: userB.profile.id,
            nickname: userB.profile.nickname,
            avatar: userB.profile.avatar,
            interests: userB.profile.interests,
          }
        });

        notifyUser(matchedUserIdB, {
          type: "match-success",
          partner: {
            id: userA.profile.id,
            nickname: userA.profile.nickname,
            avatar: userA.profile.avatar,
            interests: userA.profile.interests,
          }
        });

        broadcastMatchStats();
        break; // Match one pair per scan loop to avoid index conflicts; next loop will match remaining
      }
    }
  }
}

// WebSocket Event handler
wss.on("connection", (ws) => {
  let currentUserId: string | null = null;
  let currentRoomId: string | null = null;

  ws.on("message", (rawMessage) => {
    try {
      const data = JSON.parse(rawMessage.toString());
      
      switch (data.type) {
        case "init": {
          const { id, nickname, avatar, interests, email, authMethod, isLoggedIn, gender, interestedIn, latitude, longitude, bio, images } = data;
          currentUserId = id;

          // Initialize user in directory
          const profile: UserProfile = {
            id,
            nickname: nickname || `Chatter#${Math.floor(1000 + Math.random() * 9000)}`,
            avatar: avatar || "✨",
            interests: Array.isArray(interests) ? interests : [],
            status: "idle",
            matchedWith: null,
            email,
            authMethod,
            isLoggedIn,
            gender: gender || "male",
            interestedIn: interestedIn || "female",
            latitude: latitude !== undefined ? Number(latitude) : undefined,
            longitude: longitude !== undefined ? Number(longitude) : undefined,
            bio: bio || "",
            images: Array.isArray(images) ? images : (avatar ? [avatar] : [])
          };

          const existing = activeUsers.get(id);
          if (existing) {
            existing.ws = ws;
            existing.profile = profile;
            existing.lastSeen = Date.now();
          } else {
            activeUsers.set(id, {
              ws,
              profile,
              lastSeen: Date.now(),
              inbox: [],
              currentRoomId: null,
            });
          }
          
          // Send initial details and state
          ws.send(JSON.stringify({
            type: "init-confirm",
            profile,
            moodPosts: moodPosts.slice(-40).reverse(), // Send last 40 posts newest first
            rooms: initialRooms.map((room) => ({
              ...room,
              onlineCount: roomMembers.get(room.id)?.size || 0,
            })),
          }));

          broadcastMatchStats();
          break;
        }

        case "update-profile": {
          if (!currentUserId) return;
          const userRecord = activeUsers.get(currentUserId);
          if (userRecord) {
            userRecord.profile.nickname = data.nickname || userRecord.profile.nickname;
            userRecord.profile.avatar = data.avatar || userRecord.profile.avatar;
            userRecord.profile.interests = Array.isArray(data.interests) ? data.interests : userRecord.profile.interests;
            userRecord.profile.email = data.email !== undefined ? data.email : userRecord.profile.email;
            userRecord.profile.authMethod = data.authMethod !== undefined ? data.authMethod : userRecord.profile.authMethod;
            userRecord.profile.isLoggedIn = data.isLoggedIn !== undefined ? data.isLoggedIn : userRecord.profile.isLoggedIn;
            userRecord.profile.gender = data.gender !== undefined ? data.gender : userRecord.profile.gender;
            userRecord.profile.interestedIn = data.interestedIn !== undefined ? data.interestedIn : userRecord.profile.interestedIn;
            userRecord.profile.latitude = data.latitude !== undefined ? (Number(data.latitude) || undefined) : userRecord.profile.latitude;
            userRecord.profile.longitude = data.longitude !== undefined ? (Number(data.longitude) || undefined) : userRecord.profile.longitude;
            userRecord.profile.bio = data.bio !== undefined ? data.bio : userRecord.profile.bio;
            userRecord.profile.images = Array.isArray(data.images) ? data.images : userRecord.profile.images;
            
            ws.send(JSON.stringify({
              type: "profile-updated",
              profile: userRecord.profile,
            }));
          }
          break;
        }

        case "start-matching": {
          if (!currentUserId) return;
          const userRecord = activeUsers.get(currentUserId);
          if (userRecord) {
            // Cancel current grouping first if any
            if (userRecord.profile.status === "chatting" && userRecord.profile.matchedWith) {
              disconnectPartner(currentUserId);
            }

            userRecord.profile.status = "matching";
            if (!matchingQueue.includes(currentUserId)) {
              matchingQueue.push(currentUserId);
            }
            
            ws.send(JSON.stringify({ type: "matching-started" }));
            broadcastMatchStats();
            performMatchmaking();
          }
          break;
        }

        case "stop-matching": {
          if (!currentUserId) return;
          const userRecord = activeUsers.get(currentUserId);
          if (userRecord) {
            userRecord.profile.status = "idle";
            const index = matchingQueue.indexOf(currentUserId);
            if (index !== -1) {
              matchingQueue.splice(index, 1);
            }
            ws.send(JSON.stringify({ type: "matching-stopped" }));
            broadcastMatchStats();
          }
          break;
        }

        case "send-private-message": {
          if (!currentUserId) return;
          const userRecord = activeUsers.get(currentUserId);
          if (userRecord && userRecord.profile.matchedWith) {
            const partnerId = userRecord.profile.matchedWith;
            const partnerRecord = activeUsers.get(partnerId);
            
            const message: ChatMessage = {
              id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              senderId: currentUserId,
              senderName: userRecord.profile.nickname,
              text: data.text || "",
              timestamp: Date.now(),
              type: "text"
            };

            // Send to partner backing up polling fallback
            if (partnerRecord) {
              notifyUser(partnerId, {
                type: "private-message",
                message
              });
            }

            // Confirm back to sender
            ws.send(JSON.stringify({
              type: "private-message-confirm",
              message
            }));
          }
          break;
        }

        case "typing": {
          if (!currentUserId) return;
          const userRecord = activeUsers.get(currentUserId);
          if (userRecord && userRecord.profile.matchedWith) {
            const partnerRecord = activeUsers.get(userRecord.profile.matchedWith);
            if (partnerRecord) {
              notifyUser(userRecord.profile.matchedWith, {
                type: "partner-typing",
                isTyping: !!data.isTyping
              });
            }
          }
          break;
        }

        case "disconnect-peer": {
          if (!currentUserId) return;
          disconnectPartner(currentUserId);
          break;
        }

        case "connect-direct": {
          if (!currentUserId) return;
          const userRecord = activeUsers.get(currentUserId);
          const partnerId = data.partnerId;
          const partnerRecord = activeUsers.get(partnerId);
          if (userRecord && partnerRecord) {
            const qIdxA = matchingQueue.indexOf(currentUserId);
            if (qIdxA !== -1) matchingQueue.splice(qIdxA, 1);
            const qIdxB = matchingQueue.indexOf(partnerId);
            if (qIdxB !== -1) matchingQueue.splice(qIdxB, 1);

            disconnectPartner(currentUserId);
            disconnectPartner(partnerId);

            userRecord.profile.status = "chatting";
            userRecord.profile.matchedWith = partnerId;

            partnerRecord.profile.status = "chatting";
            partnerRecord.profile.matchedWith = currentUserId;

            notifyUser(currentUserId, {
              type: "match-success",
              partner: {
                id: partnerRecord.profile.id,
                nickname: partnerRecord.profile.nickname,
                avatar: partnerRecord.profile.avatar,
                interests: partnerRecord.profile.interests,
                gender: partnerRecord.profile.gender,
                bio: partnerRecord.profile.bio,
                images: partnerRecord.profile.images,
              }
            });

            notifyUser(partnerId, {
              type: "match-success",
              partner: {
                id: userRecord.profile.id,
                nickname: userRecord.profile.nickname,
                avatar: userRecord.profile.avatar,
                interests: userRecord.profile.interests,
                gender: userRecord.profile.gender,
                bio: userRecord.profile.bio,
                images: userRecord.profile.images,
              }
            });

            broadcastMatchStats();
          }
          break;
        }

        case "post-mood": {
          if (!currentUserId) return;
          const userRecord = activeUsers.get(currentUserId);
          if (userRecord) {
            const newPost: MoodPost = {
              id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              userId: currentUserId,
              nickname: userRecord.profile.nickname,
              avatar: userRecord.profile.avatar,
              text: data.text || "",
              tags: Array.isArray(data.tags) ? data.tags : [],
              color: data.color || "linear-gradient(135deg, #1e3a8a, #3b82f6)",
              createdAt: Date.now(),
            };

            moodPosts.push(newPost);
            
            // Limit to last 100 posts to keep memory clean
            if (moodPosts.length > 100) {
              moodPosts.shift();
            }

            // Broadcast newest post index to all
            broadcastToAll({
              type: "moods-updated",
              moodPosts: moodPosts.slice(-40).reverse(),
            });
          }
          break;
        }

        case "join-room": {
          if (!currentUserId) return;
          const roomId = data.roomId;
          
          // Leave old room representation if any
          if (currentRoomId) {
            const oldRoom = roomMembers.get(currentRoomId);
            if (oldRoom) {
              oldRoom.delete(currentUserId);
            }
          }

          if (roomMembers.has(roomId)) {
            roomMembers.get(roomId)?.add(currentUserId);
            currentRoomId = roomId;

            ws.send(JSON.stringify({
              type: "room-joined",
              roomId,
              status: "success",
            }));

            // Sync updated counts
            broadcastRoomsStatus();
          }
          break;
        }

        case "leave-room": {
          if (!currentUserId || !currentRoomId) return;
          const rSet = roomMembers.get(currentRoomId);
          if (rSet) {
            rSet.delete(currentUserId);
          }
          ws.send(JSON.stringify({
            type: "room-left",
            roomId: currentRoomId,
          }));
          currentRoomId = null;
          broadcastRoomsStatus();
          break;
        }

        case "send-room-message": {
          if (!currentUserId || !currentRoomId) return;
          const userRecord = activeUsers.get(currentUserId);
          if (userRecord) {
            const message: ChatMessage = {
              id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              senderId: currentUserId,
              senderName: userRecord.profile.nickname,
              text: data.text || "",
              timestamp: Date.now(),
              type: "text",
            };

            // Broadcast message to everyone currently active in this room
            const memberIds = roomMembers.get(currentRoomId);
            if (memberIds) {
              for (const memberId of memberIds) {
                const memberRecord = activeUsers.get(memberId);
                if (memberRecord) {
                  notifyUser(memberId, {
                    type: "room-message",
                    roomId: currentRoomId,
                    message,
                  });
                }
              }
            }
          }
          break;
        }
      }
    } catch (err) {
      console.error("Failed to parse socket packet:", err);
    }
  });

  ws.on("close", () => {
    if (currentUserId) {
      // Cleanup matching queue
      const qIndex = matchingQueue.indexOf(currentUserId);
      if (qIndex !== -1) {
        matchingQueue.splice(qIndex, 1);
      }

      // Cleanup room memberships
      if (currentRoomId) {
        const rSet = roomMembers.get(currentRoomId);
        if (rSet) {
          rSet.delete(currentUserId);
        }
      }

      // Disconnect matched peer if existing
      disconnectPartner(currentUserId);

      // Delete active user mapping
      activeUsers.delete(currentUserId);

      // Broadcast stat changes
      broadcastMatchStats();
      broadcastRoomsStatus();
    }
  });
});

// Helper for resetting partner details securely
function disconnectPartner(userId: string) {
  const userRecord = activeUsers.get(userId);
  if (userRecord && userRecord.profile.matchedWith) {
    const partnerId = userRecord.profile.matchedWith;
    const partnerRecord = activeUsers.get(partnerId);

    // Update user profile status back to idle
    userRecord.profile.status = "idle";
    userRecord.profile.matchedWith = null;

    notifyUser(userId, { type: "peer-disconnected", systemMsg: "You have disconnected from the chat." });

    if (partnerRecord) {
      partnerRecord.profile.status = "idle";
      partnerRecord.profile.matchedWith = null;
      notifyUser(partnerId, {
        type: "peer-disconnected",
        systemMsg: "Stranger has disconnected from the chat session."
      });
    }
  }
}

// Periodic cleanup sweep to remove inactive polling/HTTP-only users (idle for > 15s) and release matchmaking status
setInterval(() => {
  const now = Date.now();
  let statusChanged = false;
  for (const [userId, record] of activeUsers.entries()) {
    if (userId.startsWith("sim-")) continue;
    const isWSActive = record.ws && record.ws.readyState === WebSocket.OPEN;
    if (now - record.lastSeen > 15000 && !isWSActive) {
      console.log(`Pruning inactive polling chatter: ${userId} (${record.profile.nickname})`);

      // 1. Remove from matching queue
      const qIndex = matchingQueue.indexOf(userId);
      if (qIndex !== -1) {
        matchingQueue.splice(qIndex, 1);
      }

      // 2. Remove room membership representation
      if (record.currentRoomId) {
        const rSet = roomMembers.get(record.currentRoomId);
        if (rSet) {
          rSet.delete(userId);
        }
      }

      // 3. Disconnect partner
      disconnectPartner(userId);

      // 4. Remove active key
      activeUsers.delete(userId);
      statusChanged = true;
    }
  }
  
  if (statusChanged) {
    broadcastMatchStats();
    broadcastRoomsStatus();
  }
}, 10000);

// Vite and Express serving integration
async function startServer() {
  // Parsing json request payloads
  app.use(express.json());

  // Mounting API routes / endpoints if required
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", activeUsers: activeUsers.size });
  });

  app.get("/api/people", (req, res) => {
    const list = Array.from(activeUsers.values())
      .filter(record => record.profile.isLoggedIn !== false)
      .map(record => ({
        id: record.profile.id,
        nickname: record.profile.nickname,
        avatar: record.profile.avatar,
        interests: record.profile.interests,
        status: record.profile.status,
        email: record.profile.email || `${record.profile.nickname.toLowerCase()}@example.com`,
        authMethod: record.profile.authMethod || "guest",
        isLoggedIn: record.profile.isLoggedIn !== false,
        gender: record.profile.gender,
        interestedIn: record.profile.interestedIn,
        latitude: record.profile.latitude,
        longitude: record.profile.longitude,
        bio: record.profile.bio,
        images: record.profile.images || (record.profile.avatar ? [record.profile.avatar] : [])
      }));
    res.json({ people: list });
  });

  // REST API: Action pipeline for fallbacks and REST queries
  app.post("/api/chat/action", (req, res) => {
    const data = req.body;
    const currentUserId = data.id;

    if (!currentUserId) {
      return res.status(400).json({ error: "Missing user ID (id)" });
    }

    // Update client lastSeen since they sent an action
    let record = activeUsers.get(currentUserId);
    if (!record) {
      // If user's record does not exist on server, heal dynamically
      const profile: UserProfile = {
        id: currentUserId,
        nickname: data.nickname || `Chatter#${Math.floor(1000 + Math.random() * 9000)}`,
        avatar: data.avatar || "✨",
        interests: Array.isArray(data.interests) ? data.interests : ["Music", "Gaming"],
        status: "idle",
        matchedWith: null,
      };
      record = {
        profile,
        lastSeen: Date.now(),
        inbox: [],
        currentRoomId: null,
      };
      activeUsers.set(currentUserId, record);
    } else {
      record.lastSeen = Date.now();
    }

    const userRecord = record;

    try {
      switch (data.type) {
        case "init": {
          const { nickname, avatar, interests, email, authMethod, isLoggedIn, gender, interestedIn, latitude, longitude, bio, images } = data;
          userRecord.profile.nickname = nickname || userRecord.profile.nickname;
          userRecord.profile.avatar = avatar || userRecord.profile.avatar;
          userRecord.profile.interests = Array.isArray(interests) ? interests : userRecord.profile.interests;
          userRecord.profile.email = email || userRecord.profile.email;
          userRecord.profile.authMethod = authMethod || userRecord.profile.authMethod;
          userRecord.profile.isLoggedIn = isLoggedIn !== undefined ? isLoggedIn : userRecord.profile.isLoggedIn;
          userRecord.profile.gender = gender !== undefined ? gender : userRecord.profile.gender;
          userRecord.profile.interestedIn = interestedIn !== undefined ? interestedIn : userRecord.profile.interestedIn;
          userRecord.profile.latitude = latitude !== undefined ? Number(latitude) : userRecord.profile.latitude;
          userRecord.profile.longitude = longitude !== undefined ? Number(longitude) : userRecord.profile.longitude;
          userRecord.profile.bio = bio !== undefined ? bio : userRecord.profile.bio;
          userRecord.profile.images = Array.isArray(images) ? images : (userRecord.profile.avatar ? [userRecord.profile.avatar] : []);

          // Force an init-confirm into inbox
          notifyUser(currentUserId, {
            type: "init-confirm",
            profile: userRecord.profile,
            moodPosts: moodPosts.slice(-40).reverse(),
            rooms: initialRooms.map((room) => ({
              ...room,
              onlineCount: roomMembers.get(room.id)?.size || 0,
            })),
          });
          
          broadcastMatchStats();
          break;
        }

        case "update-profile": {
          userRecord.profile.nickname = data.nickname || userRecord.profile.nickname;
          userRecord.profile.avatar = data.avatar || userRecord.profile.avatar;
          userRecord.profile.interests = Array.isArray(data.interests) ? data.interests : userRecord.profile.interests;
          userRecord.profile.email = data.email !== undefined ? data.email : userRecord.profile.email;
          userRecord.profile.authMethod = data.authMethod !== undefined ? data.authMethod : userRecord.profile.authMethod;
          userRecord.profile.isLoggedIn = data.isLoggedIn !== undefined ? data.isLoggedIn : userRecord.profile.isLoggedIn;
          userRecord.profile.gender = data.gender !== undefined ? data.gender : userRecord.profile.gender;
          userRecord.profile.interestedIn = data.interestedIn !== undefined ? data.interestedIn : userRecord.profile.interestedIn;
          userRecord.profile.latitude = data.latitude !== undefined ? Number(data.latitude) : userRecord.profile.latitude;
          userRecord.profile.longitude = data.longitude !== undefined ? Number(data.longitude) : userRecord.profile.longitude;
          userRecord.profile.bio = data.bio !== undefined ? data.bio : userRecord.profile.bio;
          userRecord.profile.images = Array.isArray(data.images) ? data.images : userRecord.profile.images;
          
          notifyUser(currentUserId, {
            type: "profile-updated",
            profile: userRecord.profile,
          });
          break;
        }

        case "start-matching": {
          if (userRecord.profile.status === "chatting" && userRecord.profile.matchedWith) {
            disconnectPartner(currentUserId);
          }

          userRecord.profile.status = "matching";
          if (!matchingQueue.includes(currentUserId)) {
            matchingQueue.push(currentUserId);
          }
          
          notifyUser(currentUserId, { type: "matching-started" });
          broadcastMatchStats();
          performMatchmaking();
          break;
        }

        case "stop-matching": {
          userRecord.profile.status = "idle";
          const index = matchingQueue.indexOf(currentUserId);
          if (index !== -1) {
            matchingQueue.splice(index, 1);
          }
          notifyUser(currentUserId, { type: "matching-stopped" });
          broadcastMatchStats();
          break;
        }

        case "send-private-message": {
          if (userRecord.profile.matchedWith) {
            const partnerId = userRecord.profile.matchedWith;
            const partnerRecord = activeUsers.get(partnerId);
            
            const message: ChatMessage = {
              id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              senderId: currentUserId,
              senderName: userRecord.profile.nickname,
              text: data.text || "",
              timestamp: Date.now(),
              type: "text"
            };

            if (partnerRecord) {
              notifyUser(partnerId, {
                type: "private-message",
                message
              });
            }

            notifyUser(currentUserId, {
              type: "private-message-confirm",
              message
            });
          }
          break;
        }

        case "typing": {
          if (userRecord.profile.matchedWith) {
            notifyUser(userRecord.profile.matchedWith, {
              type: "partner-typing",
              isTyping: !!data.isTyping
            });
          }
          break;
        }

        case "disconnect-peer": {
          disconnectPartner(currentUserId);
          break;
        }

        case "connect-direct": {
          const partnerId = data.partnerId;
          const partnerRecord = activeUsers.get(partnerId);
          if (userRecord && partnerRecord) {
            const qIdxA = matchingQueue.indexOf(currentUserId);
            if (qIdxA !== -1) matchingQueue.splice(qIdxA, 1);
            const qIdxB = matchingQueue.indexOf(partnerId);
            if (qIdxB !== -1) matchingQueue.splice(qIdxB, 1);

            disconnectPartner(currentUserId);
            disconnectPartner(partnerId);

            userRecord.profile.status = "chatting";
            userRecord.profile.matchedWith = partnerId;

            partnerRecord.profile.status = "chatting";
            partnerRecord.profile.matchedWith = currentUserId;

            notifyUser(currentUserId, {
              type: "match-success",
              partner: {
                id: partnerRecord.profile.id,
                nickname: partnerRecord.profile.nickname,
                avatar: partnerRecord.profile.avatar,
                interests: partnerRecord.profile.interests,
                gender: partnerRecord.profile.gender,
                bio: partnerRecord.profile.bio,
                images: partnerRecord.profile.images,
              }
            });

            notifyUser(partnerId, {
              type: "match-success",
              partner: {
                id: userRecord.profile.id,
                nickname: userRecord.profile.nickname,
                avatar: userRecord.profile.avatar,
                interests: userRecord.profile.interests,
                gender: userRecord.profile.gender,
                bio: userRecord.profile.bio,
                images: userRecord.profile.images,
              }
            });

            broadcastMatchStats();
          }
          break;
        }

        case "post-mood": {
          const newPost: MoodPost = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            userId: currentUserId,
            nickname: userRecord.profile.nickname,
            avatar: userRecord.profile.avatar,
            text: data.text || "",
            tags: Array.isArray(data.tags) ? data.tags : [],
            color: data.color || "linear-gradient(135deg, #1e3a8a, #3b82f6)",
            createdAt: Date.now(),
          };

          moodPosts.push(newPost);
          
          if (moodPosts.length > 100) {
            moodPosts.shift();
          }

          broadcastToAll({
            type: "moods-updated",
            moodPosts: moodPosts.slice(-40).reverse(),
          });
          break;
        }

        case "join-room": {
          const roomId = data.roomId;
          
          if (userRecord.currentRoomId) {
            const oldRoom = roomMembers.get(userRecord.currentRoomId);
            if (oldRoom) {
              oldRoom.delete(currentUserId);
            }
          }

          if (roomMembers.has(roomId)) {
            roomMembers.get(roomId)?.add(currentUserId);
            userRecord.currentRoomId = roomId;

            notifyUser(currentUserId, {
              type: "room-joined",
              roomId,
              status: "success",
            });

            broadcastRoomsStatus();
          }
          break;
        }

        case "leave-room": {
          if (userRecord.currentRoomId) {
            const rSet = roomMembers.get(userRecord.currentRoomId);
            if (rSet) {
              rSet.delete(currentUserId);
            }
            notifyUser(currentUserId, {
              type: "room-left",
              roomId: userRecord.currentRoomId,
            });
            userRecord.currentRoomId = null;
            broadcastRoomsStatus();
          }
          break;
        }

        case "send-room-message": {
          if (userRecord.currentRoomId) {
            const message: ChatMessage = {
              id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              senderId: currentUserId,
              senderName: userRecord.profile.nickname,
              text: data.text || "",
              timestamp: Date.now(),
              type: "text",
            };

            const memberIds = roomMembers.get(userRecord.currentRoomId);
            if (memberIds) {
              for (const memberId of memberIds) {
                notifyUser(memberId, {
                  type: "room-message",
                  roomId: userRecord.currentRoomId,
                  message,
                });
              }
            }
          }
          break;
        }
      }
    } catch (error) {
      console.error("Error in action handler:", error);
      return res.status(500).json({ error: "Internal error processing action" });
    }

    res.json({ success: true });
  });

  // REST API: Pull events in client inbox and report stats
  app.get("/api/chat/sync", (req, res) => {
    const currentUserId = req.query.id as string;
    if (!currentUserId) {
      return res.status(400).json({ error: "Missing user ID (id)" });
    }

    let userRecord = activeUsers.get(currentUserId);
    if (!userRecord) {
      // Dynamically register so user can start polling
      const profile: UserProfile = {
        id: currentUserId,
        nickname: `Chatter#${Math.floor(1000 + Math.random() * 9000)}`,
        avatar: "✨",
        interests: ["Music", "Gaming"],
        status: "idle",
        matchedWith: null,
      };
      userRecord = {
        profile,
        lastSeen: Date.now(),
        inbox: [],
        currentRoomId: null,
      };
      activeUsers.set(currentUserId, userRecord);

      // Initial sync context
      userRecord.inbox.push({
        type: "init-confirm",
        profile: userRecord.profile,
        moodPosts: moodPosts.slice(-40).reverse(),
        rooms: initialRooms.map((room) => ({
          ...room,
          onlineCount: roomMembers.get(room.id)?.size || 0,
        })),
      });
      
      broadcastMatchStats();
    }

    // Update ping timestamp
    userRecord.lastSeen = Date.now();

    // Grab queued events and clear queue
    const events = [...userRecord.inbox];
    userRecord.inbox = [];

    res.json({
      events,
      timestamp: Date.now(),
    });
  });

  // Serve static assets or use Vite dev server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[StrangerChat] Modern multi-user full-stack container running on http://localhost:${PORT}`);
  });
}

startServer();
