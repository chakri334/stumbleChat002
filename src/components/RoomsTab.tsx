import React, { useState, useRef, useEffect } from "react";
import { 
  Users, Hash, ArrowLeft, Send, Sparkles, Gamepad2, Laptop, Music, Volume2, 
  Smile, ShieldAlert 
} from "lucide-react";
import { UserProfile, RoomInfo, ChatMessage } from "../types";

interface RoomsTabProps {
  profile: UserProfile;
  rooms: RoomInfo[];
  roomMessages: ChatMessage[];
  activeRoomId: string | null;
  onJoinRoom: (roomId: string) => void;
  onLeaveRoom: () => void;
  onSendRoomMessage: (text: string) => void;
}

export default function RoomsTab({
  profile,
  rooms,
  roomMessages,
  activeRoomId,
  onJoinRoom,
  onLeaveRoom,
  onSendRoomMessage,
}: RoomsTabProps) {
  const [inputText, setInputText] = useState("");
  const threadEndRef = useRef<HTMLDivElement>(null);
  
  // Scroll to bottom when room messages update
  useEffect(() => {
    if (activeRoomId) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [roomMessages, activeRoomId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = inputText.trim();
    if (!txt) return;

    onSendRoomMessage(txt);
    setInputText("");
  };

  // Helper inside rooms list component to render correct icon
  const getRoomIcon = (id: string) => {
    switch (id) {
      case "#gaming":
        return <Gamepad2 className="h-5 w-5 text-sky-450" />;
      case "#music":
        return <Music className="h-5 w-5 text-purple-400" />;
      case "#coding":
        return <Laptop className="h-5 w-5 text-emerald-400" />;
      default:
        return <Users className="h-5 w-5 text-teal-400" />;
    }
  };

  const activeRoom = rooms.find(r => r.id === activeRoomId);

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-slate-950 font-sans">
      
      {activeRoomId && activeRoom ? (
        
        /* 1. Case: Inside specific group chat room */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Room Header inside lobby */}
          <div className="border-b border-slate-800 bg-slate-900/40 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <button
                onClick={onLeaveRoom}
                id="btn-leave-room"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                title="Go back to rooms directory"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-950 border border-slate-800 select-none">
                {getRoomIcon(activeRoomId)}
              </div>

              <div className="overflow-hidden">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-white text-sm md:text-base leading-none">
                    {activeRoom.name}
                  </h3>
                  <span className="rounded-full bg-slate-950 border border-slate-800 px-2 py-0.5 text-[9px] font-bold text-slate-400">
                    {activeRoom.onlineCount} online
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 truncate mt-0.5">
                  {activeRoom.description}
                </p>
              </div>
            </div>
            
            <span className="text-[10px] font-mono select-none uppercase tracking-widest text-slate-500 hidden sm:block">
              EPHEMERAL CHANNEL
            </span>
          </div>

          {/* Group Chat Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {roomMessages.length === 0 ? (
              <div className="text-center py-16 text-slate-700 italic flex flex-col items-center justify-center space-y-2">
                <Hash className="h-8 w-8 text-slate-800 animate-pulse" />
                <span className="text-xs">Silence inside the lobby. Reach out and start the conversation!</span>
              </div>
            ) : (
              roomMessages.map((msg) => {
                const isMe = msg.senderId === profile.id;
                
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] md:max-w-[70%] ${
                      isMe ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
                    <span className="text-[9px] font-mono text-slate-500 mb-0.5 px-1 uppercase">
                      {isMe ? "You" : msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <div
                      className={`rounded-2xl px-4 py-2 text-xs leading-relaxed shadow-sm ${
                        isMe
                          ? "bg-gradient-to-tr from-purple-500 to-purple-600 text-white font-medium rounded-tr-none"
                          : "bg-slate-900 border border-slate-805 text-slate-100 rounded-tl-none"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}

            <div ref={threadEndRef} />
          </div>

          {/* Input control docks inside rooms */}
          <form
            onSubmit={handleSend}
            className="border-t border-slate-900 p-4 bg-slate-950/80 backdrop-blur-sm flex gap-2 items-center"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              maxLength={400}
              id="room-chat-input"
              className="flex-1 min-w-0 rounded-xl border border-slate-800 bg-slate-910 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none transition-all font-sans"
              placeholder={`Send message to ${activeRoom.name}...`}
            />

            <button
              type="submit"
              disabled={!inputText.trim()}
              id="btn-room-send"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500 text-white hover:bg-purple-600 transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>

        </div>

      ) : (

        /* 2. Case: Rooms Dashboard List */
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          <div className="mx-auto max-w-4xl space-y-4">
            
            {/* Header info */}
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white flex items-center gap-1.5 font-sans">
                <Users className="h-5 w-5 text-purple-400" />
                Live Interest Lounges
              </h2>
              <p className="text-xs text-slate-400">
                Join a dynamic public lounge to chat simultaneously with all active online users.
              </p>
            </div>

            {/* List Board of rooms */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  id={`room-card-${room.id.replace("#", "")}`}
                  className="rounded-2xl border border-slate-900 bg-slate-900/20 p-5 flex flex-col justify-between hover:border-slate-800 transition-all shadow hover:shadow-lg"
                >
                  <div className="space-y-2.5">
                    {/* Header line */}
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 border border-slate-800">
                        {getRoomIcon(room.id)}
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded-full border border-emerald-500/10 font-mono uppercase tracking-wide">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                        {room.onlineCount} online
                      </div>
                    </div>

                    {/* Room Info */}
                    <div className="space-y-1">
                      <h3 className="font-extrabold text-white text-sm">{room.name}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed font-sans font-normal min-h-[32px]">
                        {room.description}
                      </p>
                    </div>
                  </div>

                  {/* Join Action button */}
                  <div className="pt-4 mt-3 border-t border-slate-850 flex justify-end">
                    <button
                      onClick={() => onJoinRoom(room.id)}
                      id={`btn-join-${room.id.replace("#", "")}`}
                      className="rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white px-4 py-2 text-xs font-semibold text-slate-200 transition-all border border-slate-700/55 shadow active:scale-95 cursor-pointer"
                    >
                      Connect Room
                    </button>
                  </div>

                </div>
              ))}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
