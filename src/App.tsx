import { useState, useEffect, useRef } from "react";
import { UserProfile, ChatMessage, RoomInfo } from "./types";
import { Users, Radio, MessageSquare, User } from "lucide-react";
import Header from "./components/Header";
import MatchTab from "./components/MatchTab";
import SignIn from "./components/SignIn";
import PeopleTab from "./components/PeopleTab";
import ProfileTab from "./components/ProfileTab";

// Helpful preset generators for initial values
const ADJECTIVES = ["Chill", "Sunny", "Cozy", "Mellow", "Cosmic", "Wandering", "Silent", "Neon", "Spunky", "Groovy"];
const NOUNS = ["Panda", "Fox", "Explorer", "Coder", "Gamer", "Artist", "Astronaut", "Surfer", "Novelist", "Drifter"];
const AVATARS = ["👽", "🦁", "🦊", "🐼", "🦄", "☕", "🎮", "🎸", "🚀", "👾", "🌙", "🌊"];

function generateRandomProfile(): UserProfile {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
  
  return {
    id: `usr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    nickname: `${adj}${noun}`,
    avatar,
    interests: ["Music", "Gaming"],
    status: "idle",
    matchedWith: null,
    isLoggedIn: false,
  };
}

export default function App() {
  // 1. Core Profile & Identity State
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem("scre_chat_profile");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id) {
          return {
            ...parsed,
            status: "idle", // Reset status to idle on load
            matchedWith: null,
          };
        }
      } catch (e) {
        console.error("Failed to parse saved profile:", e);
      }
    }
    return generateRandomProfile();
  });

  // Save profile updates to localStorage
  useEffect(() => {
    localStorage.setItem("scre_chat_profile", JSON.stringify(profile));
  }, [profile]);

  // Automatically request/update user's real coordinate geolocation on load
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          setProfile((prev) => {
            const next = { ...prev, latitude: lat, longitude: lon };
            sendEvent("update-profile", {
              nickname: next.nickname,
              avatar: next.avatar,
              interests: next.interests,
              email: next.email,
              authMethod: next.authMethod,
              isLoggedIn: next.isLoggedIn,
              gender: next.gender,
              interestedIn: next.interestedIn,
              latitude: lat,
              longitude: lon,
              bio: next.bio,
              images: next.images,
            });
            return next;
          });
        },
        (err) => {
          console.log("Could not automatically retrieve Geolocation:", err.message);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    }
  }, []);

  // 2. Tab Navigation state (options after sign-in: people, match, chats, profile)
  const [activeTab, setActiveTab] = useState<"people" | "match" | "chats" | "profile">("people");

  // 3. WS Client state
  const [wsConnected, setWsConnected] = useState(false);
  const [telemetryStats, setTelemetryStats] = useState({ onlineCount: 1, inQueueCount: 0, chattingCount: 0 });
  
  // Group Rooms Lists
  const [roomsList, setRoomsList] = useState<RoomInfo[]>([]);

  // Matches State
  const [partner, setPartner] = useState<UserProfile | null>(null);
  const [isMatching, setIsMatching] = useState(false);
  const [privateMessages, setPrivateMessages] = useState<ChatMessage[]>([]);
  const [partnerTyping, setPartnerTyping] = useState(false);

  // Active Lobby/Room State
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const activeRoomIdRef = useRef<string | null>(null);

  const updateActiveRoomId = (id: string | null) => {
    setActiveRoomId(id);
    activeRoomIdRef.current = id;
  };

  const [roomMessages, setRoomMessages] = useState<ChatMessage[]>([]);

  // WS Socket connection references
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptRef = useRef<number>(0);

  // Send uniform action payload supporting active WS or direct HTTP fallback
  const sendEvent = async (type: string, data: any = {}) => {
    const payload = { type, id: profile.id, ...data };
    
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      try {
        socketRef.current.send(JSON.stringify(payload));
        return;
      } catch (e) {
        console.warn("[StrangerChat Engine] WS issue, transferring payload to REST:", e);
      }
    }

    try {
      const res = await fetch("/api/chat/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        console.warn("[StrangerChat Engine] Action API transfer status was down:", res.statusText);
      }
    } catch (err) {
      console.error("[StrangerChat Engine] REST action transmit crashed:", err);
    }
  };

  // State update dispatcher shared between WS messages and HTTP polling updates
  const handleIncomingEvent = (data: any) => {
    switch (data.type) {
      case "init-confirm": {
        if (data.profile) {
          setProfile(prev => ({
            ...prev,
            status: data.profile.status,
            matchedWith: data.profile.matchedWith,
          }));
        }
        if (data.rooms) setRoomsList(data.rooms);
        break;
      }

      case "profile-updated": {
        if (data.profile) {
          setProfile(prev => ({
            ...prev,
            nickname: data.profile.nickname,
            avatar: data.profile.avatar,
            interests: data.profile.interests,
            email: data.profile.email,
            authMethod: data.profile.authMethod,
            isLoggedIn: data.profile.isLoggedIn,
          }));
        }
        break;
      }

      case "stats-update": {
        setTelemetryStats({
          onlineCount: data.onlineCount || 1,
          inQueueCount: data.inQueueCount || 0,
          chattingCount: data.chattingCount || 0,
        });
        break;
      }

      case "rooms-update": {
        if (data.rooms) setRoomsList(data.rooms);
        break;
      }

      case "matching-started": {
        setIsMatching(true);
        setPartner(null);
        setPrivateMessages([]);
        break;
      }

      case "matching-stopped": {
        setIsMatching(false);
        break;
      }

      case "match-success": {
        setIsMatching(false);
        setPartner(data.partner);
        setPrivateMessages([
          {
            id: `sys-${Date.now()}`,
            senderId: "system",
            senderName: "System",
            text: "✨ You are now connected with a Stranger! Respect privacy and have a cozy conversation.",
            timestamp: Date.now(),
            type: "system",
          }
        ]);
        // Jump instantly to chats tab for private messaging
        setActiveTab("chats");
        break;
      }

      case "private-message": {
        setPrivateMessages(prev => [...prev, data.message]);
        break;
      }

      case "private-message-confirm": {
        setPrivateMessages(prev => [...prev, data.message]);
        break;
      }

      case "partner-typing": {
        setPartnerTyping(!!data.isTyping);
        break;
      }

      case "peer-disconnected": {
        setPartner(null);
        setPartnerTyping(false);
        setPrivateMessages(prev => [
          ...prev,
          {
            id: `sys-${Date.now()}`,
            senderId: "system",
            senderName: "System",
            text: data.systemMsg || "Stranger left this chat session.",
            timestamp: Date.now(),
            type: "system",
          }
        ]);
        break;
      }

      case "room-joined": {
        if (data.roomId) {
          updateActiveRoomId(data.roomId);
          setRoomMessages([
            {
              id: `sys-room-${Date.now()}`,
              senderId: "system",
              senderName: "System",
              text: `Welcome to the lobby! All conversations inside room channels are completely transient and disappear.`,
              timestamp: Date.now(),
              type: "system",
            }
          ]);
        }
        break;
      }

      case "room-left": {
        updateActiveRoomId(null);
        setRoomMessages([]);
        break;
      }

      case "room-message": {
        if (data.roomId === activeRoomIdRef.current) {
          setRoomMessages(prev => [...prev, data.message]);
        }
        break;
      }
    }
  };

  // Establish WebSocket connection
  const connectWebSocket = () => {
    if (socketRef.current) {
      socketRef.current.close();
    }

    const isSecure = window.location.protocol === "https:";
    const wsProtocol = isSecure ? "wss:" : "ws:";
    const wsUrl = `${wsProtocol}//${window.location.host}`;

    const ws = new WebSocket(wsUrl);
    socketRef.current = ws;

    ws.onopen = () => {
      console.log("[StrangerChat Engine] Connected safely over WS.");
      setWsConnected(true);
      reconnectAttemptRef.current = 0;
      
      // Initialize client payload immediately
      ws.send(JSON.stringify({
        type: "init",
        id: profile.id,
        nickname: profile.nickname,
        avatar: profile.avatar,
        interests: profile.interests,
        email: profile.email,
        authMethod: profile.authMethod,
        isLoggedIn: profile.isLoggedIn,
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handleIncomingEvent(data);
      } catch (err) {
        console.error("Failed to decode dynamic server socket event Payload:", err);
      }
    };

    ws.onclose = () => {
      setWsConnected(false);
      reconnectAttemptRef.current++;
      
      const delay = Math.min(3000 * Math.pow(1.5, reconnectAttemptRef.current - 1), 30000);
      reconnectTimeoutRef.current = setTimeout(() => {
        if (profile.isLoggedIn) {
          connectWebSocket();
        }
      }, delay);
    };

    ws.onerror = (err) => {
      console.debug("[StrangerChat Engine] Socket channel connection failed:", err);
    };
  };

  // Trigger WebSocket connection when user is successfully logged in
  useEffect(() => {
    if (!profile.isLoggedIn) return;

    connectWebSocket();
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [profile.id, profile.isLoggedIn]);

  // Polling fallback synchronizer
  useEffect(() => {
    if (!profile.isLoggedIn) return;

    let pollingInterval: NodeJS.Timeout | null = null;

    const runSync = async () => {
      try {
        const res = await fetch(`/api/chat/sync?id=${profile.id}`);
        if (res.ok) {
          const data = await res.json();
          if (data.events && data.events.length > 0) {
            data.events.forEach((evt: any) => {
              handleIncomingEvent(evt);
            });
          }
        }
      } catch (err) {
        console.error("[StrangerChat Engine] REST sync request failed:", err);
      }
    };

    const delay = wsConnected ? 8000 : 1500;
    pollingInterval = setInterval(runSync, delay);
    
    runSync();

    return () => {
      if (pollingInterval) clearInterval(pollingInterval);
    };
  }, [profile.id, wsConnected, profile.isLoggedIn]);

  // Handler: SignIn Connection callback
  const handleSignInComplete = (data: {
    nickname: string;
    avatar: string;
    interests: string[];
    email: string;
    authMethod: "google" | "guest";
  }) => {
    const freshProfile = {
      ...profile,
      nickname: data.nickname,
      avatar: data.avatar,
      interests: data.interests,
      email: data.email,
      authMethod: data.authMethod,
      isLoggedIn: true,
    };
    setProfile(freshProfile);
    // Push updates to database state instantly
    sendEvent("init", {
      nickname: data.nickname,
      avatar: data.avatar,
      interests: data.interests,
      email: data.email,
      authMethod: data.authMethod,
      isLoggedIn: true,
    });
  };

  // Handler: Sign-out callback resets state cleanly
  const handleSignOut = () => {
    sendEvent("disconnect-peer");
    if (activeRoomId) {
      sendEvent("leave-room");
    }

    const resetProfile = generateRandomProfile();
    setProfile(resetProfile);
    setPartner(null);
    setIsMatching(false);
    setPrivateMessages([]);
    updateActiveRoomId(null);
    setRoomMessages([]);
    setActiveTab("people");
  };

  // Handler: Update preferences settings to state & server
  const handleSaveFullProfile = (
    nickname: string,
    avatar: string,
    interests: string[],
    email?: string,
    authMethod?: "google" | "guest",
    isLoggedIn?: boolean,
    gender?: "male" | "female",
    interestedIn?: "male" | "female" | "both",
    latitude?: number,
    longitude?: number,
    bio?: string,
    images?: string[]
  ) => {
    const updated = {
      ...profile,
      nickname,
      avatar,
      interests,
      email: email || profile.email,
      authMethod: authMethod || profile.authMethod,
      isLoggedIn: isLoggedIn !== undefined ? isLoggedIn : profile.isLoggedIn,
      gender: gender !== undefined ? gender : profile.gender,
      interestedIn: interestedIn !== undefined ? interestedIn : profile.interestedIn,
      latitude: latitude !== undefined ? latitude : profile.latitude,
      longitude: longitude !== undefined ? longitude : profile.longitude,
      bio: bio !== undefined ? bio : profile.bio,
      images: images !== undefined ? images : profile.images,
    };
    setProfile(updated);
    sendEvent("update-profile", {
      nickname,
      avatar,
      interests,
      email: email || profile.email,
      authMethod: authMethod || profile.authMethod,
      isLoggedIn: isLoggedIn !== undefined ? isLoggedIn : profile.isLoggedIn,
      gender: gender !== undefined ? gender : profile.gender,
      interestedIn: interestedIn !== undefined ? interestedIn : profile.interestedIn,
      latitude: latitude !== undefined ? latitude : profile.latitude,
      longitude: longitude !== undefined ? longitude : profile.longitude,
      bio: bio !== undefined ? bio : profile.bio,
      images: images !== undefined ? images : profile.images,
    });
  };

  // Handler: Start matching queue
  const handleStartMatching = () => {
    sendEvent("start-matching");
  };

  // Handler: Stop matching queue
  const handleStopMatching = () => {
    sendEvent("stop-matching");
  };

  // Handler: Emit private message in matched session
  const handleSendMessage = (text: string) => {
    sendEvent("send-private-message", { text });
  };

  // Handler: Emit matched chat typing status
  const handleSendTyping = (isTyping: boolean) => {
    sendEvent("typing", { isTyping });
  };

  // Handler: Disconnect current match immediately
  const handleDisconnect = () => {
    sendEvent("disconnect-peer");
  };

  // Handler: Match with same tags immediately
  const handleJoinPeerWithTags = (tags: string[]) => {
    const mergedTags = Array.from(new Set([...(profile.interests || []), ...tags]));
    handleSaveFullProfile(
      profile.nickname, 
      profile.avatar, 
      mergedTags, 
      profile.email, 
      profile.authMethod, 
      true, 
      profile.gender, 
      profile.interestedIn, 
      profile.latitude, 
      profile.longitude,
      profile.bio,
      profile.images
    );
    handleStartMatching();
    setActiveTab("match");
  };

  // Handler: Setup direct instant private chat connection
  const handleConnectDirect = (partnerId: string) => {
    sendEvent("connect-direct", { partnerId });
    setActiveTab("chats");
  };

  // Handler: Join public room channel
  const handleJoinRoom = (roomId: string) => {
    sendEvent("join-room", { roomId });
  };

  // Handler: Exit public room channel
  const handleLeaveRoom = () => {
    sendEvent("leave-room");
  };

  // Handler: Send room message
  const handleSendRoomMessage = (text: string) => {
    sendEvent("send-room-message", { text });
  };

  // 4. Router: If the user is not authenticated yet, serve the SignIn screen immediately
  if (!profile.isLoggedIn) {
    return <SignIn onSignInComplete={handleSignInComplete} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950 pointer-events-auto">
      
      {/* 1. Global Header Navigation */}
      <Header
        profile={profile}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          // Leave public rooms safely if changing to another tab
          if (activeRoomId && tab !== "chats") {
            handleLeaveRoom();
          }
          setActiveTab(tab);
        }}
        onEditProfile={() => setActiveTab("profile")}
      />

      {/* 2. Primary Tab Layout Containers */}
      <main className="flex flex-1 flex-col overflow-hidden relative pb-16">
        <div className="absolute inset-0 flex flex-col p-0 pb-16">
          
          {activeTab === "people" && (
            <PeopleTab 
              profile={profile} 
              onJoinPeerWithTags={handleJoinPeerWithTags}
              onConnectDirect={handleConnectDirect}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === "match" && (
            <MatchTab
              profile={profile}
              partner={partner}
              messages={privateMessages}
              isMatching={isMatching}
              partnerTyping={partnerTyping}
              onStartMatching={handleStartMatching}
              onStopMatching={handleStopMatching}
              onSendMessage={handleSendMessage}
              onSendTyping={handleSendTyping}
              onDisconnect={handleDisconnect}
            />
          )}

          {activeTab === "chats" && (
            <div className="flex-1 flex flex-col overflow-hidden relative">
              {partner ? (
                <MatchTab
                  profile={profile}
                  partner={partner}
                  messages={privateMessages}
                  isMatching={isMatching}
                  partnerTyping={partnerTyping}
                  onStartMatching={handleStartMatching}
                  onStopMatching={handleStopMatching}
                  onSendMessage={handleSendMessage}
                  onSendTyping={handleSendTyping}
                  onDisconnect={handleDisconnect}
                />
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center space-y-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-905 border border-slate-800 text-emerald-400 shadow-xl shadow-emerald-500/5">
                    <span className="text-2xl select-none">💬</span>
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <h3 className="text-sm font-bold text-white font-sans">No Active Chats</h3>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      You are not currently conversing in an active private chat. Use the <strong>Random Chat</strong> tab to seek a match or interact on the <strong>People</strong> directory page.
                    </p>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setActiveTab("match")}
                      className="rounded-xl bg-emerald-500 font-bold text-slate-950 px-4 py-2 text-xs transition-colors hover:bg-emerald-400 font-sans"
                    >
                      Seek Partner Radar
                    </button>
                    <button
                      onClick={() => setActiveTab("people")}
                      className="rounded-xl border border-slate-800 bg-slate-900 text-slate-300 font-bold px-4 py-2 text-xs transition-colors hover:text-white hover:bg-slate-850 font-sans"
                    >
                      Browse Directory
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "profile" && (
            <ProfileTab
              profile={profile}
              onSave={handleSaveFullProfile}
              onSignOut={handleSignOut}
            />
          )}

        </div>
      </main>

      {/* 3. Bottom Tab Navigation (WhatsApp / Mobile style bar) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-900 px-4 py-2 flex justify-around items-center shadow-lg">
        <button
          onClick={() => setActiveTab("people")}
          className={`flex flex-col items-center gap-1.5 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === "people" ? "text-emerald-450 font-bold" : "text-slate-450 hover:text-slate-200"
          }`}
        >
          <Users className={`h-5 w-5 ${activeTab === "people" ? "text-emerald-400" : "text-slate-500"}`} />
          <span className="text-[10px]">People</span>
        </button>

        <button
          onClick={() => setActiveTab("match")}
          className={`flex flex-col items-center gap-1.5 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === "match" ? "text-sky-455 font-bold" : "text-slate-450 hover:text-slate-200"
          }`}
        >
          <Radio className={`h-5 w-5 ${activeTab === "match" ? "text-sky-400 animate-pulse" : "text-slate-500"}`} />
          <span className="text-[10px]">Random Chat</span>
        </button>

        <button
          onClick={() => setActiveTab("chats")}
          className={`flex flex-col items-center gap-1.5 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === "chats" ? "text-purple-455 font-bold" : "text-slate-450 hover:text-slate-200"
          }`}
        >
          <MessageSquare className={`h-5 w-5 ${activeTab === "chats" ? "text-purple-400" : "text-slate-500"}`} />
          <span className="text-[10px]">Chats</span>
        </button>

        <button
          onClick={() => setActiveTab("profile")}
          className={`flex flex-col items-center gap-1.5 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === "profile" ? "text-pink-455 font-bold" : "text-slate-450 hover:text-slate-200"
          }`}
        >
          <User className={`h-5 w-5 ${activeTab === "profile" ? "text-pink-400" : "text-slate-500"}`} />
          <span className="text-[10px]">Profile</span>
        </button>
      </div>

    </div>
  );
}
