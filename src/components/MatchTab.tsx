import React, { useState, useRef, useEffect } from "react";
import { 
  Send, Radio, MessageSquare, Loader2, RefreshCw, LogOut, 
  Smile, ShieldAlert, AlertTriangle, Sparkles, Check, CheckCheck 
} from "lucide-react";
import { UserProfile, ChatMessage } from "../types";

interface MatchTabProps {
  profile: UserProfile;
  partner: UserProfile | null;
  messages: ChatMessage[];
  isMatching: boolean;
  partnerTyping: boolean;
  onStartMatching: () => void;
  onStopMatching: () => void;
  onSendMessage: (text: string) => void;
  onSendTyping: (isTyping: boolean) => void;
  onDisconnect: () => void;
}

const SAFETY_TIPS = [
  "Protect your privacy - under no circumstances share real phone numbers, emails, or physical locations.",
  "Be respectful: Treat the stranger with kind manners. Hate speech or abuse will trigger automatic blacklisting.",
  "Disappearing logs - all connection states and chat messages are purely ephemeral. Leaving deletes everything permanently."
];

export default function MatchTab({
  profile,
  partner,
  messages,
  isMatching,
  partnerTyping,
  onStartMatching,
  onStopMatching,
  onSendMessage,
  onSendTyping,
  onDisconnect,
}: MatchTabProps) {
  const [inputText, setInputText] = useState("");
  const [showEmojiPanel, setShowEmojiPanel] = useState(false);
  const [showSafetyBanner, setShowSafetyBanner] = useState(true);
  const [isFlagged, setIsFlagged] = useState(false);
  
  const threadEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Scroll to bottom when messages list updates
  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, partnerTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = inputText.trim();
    if (!txt) return;

    onSendMessage(txt);
    setInputText("");
    onSendTyping(false);
  };

  const handleChangeInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    onSendTyping(true);

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      onSendTyping(false);
    }, 2000);
  };

  const handleAddEmoji = (emoji: string) => {
    setInputText(prev => prev + emoji);
    setShowEmojiPanel(false);
  };

  const handleFlagChat = () => {
    setIsFlagged(true);
    setTimeout(() => {
      onDisconnect();
      setIsFlagged(false);
    }, 1500);
  };

  const EMOJI_LIST = ["👍", "❤️", "😂", "😮", "😢", "🔥", "💯", "🎉", "🕶️", "🍕"];

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-slate-950 font-sans">
      
      {/* 1. Case: Peer Connected & Active Chatting */}
      {partner ? (
        <div className="flex flex-1 flex-col md:flex-row overflow-hidden">
          
          {/* Partner Details Drawer / Left Sidebar (Desktop) */}
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-900/40 p-4 space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl bg-slate-950 p-2.5 rounded-2xl border border-slate-800 select-none shadow-md">
                {partner.avatar}
              </span>
              <div className="overflow-hidden">
                <span className="text-xs font-semibold text-emerald-400 font-mono tracking-wider">
                  MATCH SUCCESS
                </span>
                <h3 className="font-bold text-white text-md truncate">{partner.nickname}</h3>
              </div>
            </div>

            {/* Matching Interests */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                Matching Interests:
              </span>
              <div className="flex flex-wrap gap-1">
                {partner.interests && partner.interests.length > 0 ? (
                  partner.interests.map((interest, idx) => {
                    // Check if is also in current user's profile to highlight
                    const isShared = (profile.interests || []).some(
                      t => t.toLowerCase().trim() === interest.toLowerCase().trim()
                    );
                    return (
                      <span
                        key={idx}
                        className={`rounded-lg px-2 py-0.5 text-xs font-medium transition-colors ${
                          isShared
                            ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/35 font-semibold"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        #{interest}
                      </span>
                    );
                  })
                ) : (
                  <span className="text-xs text-slate-600 italic">No custom profile interests specified.</span>
                )}
              </div>
            </div>

            {/* Quick Actions (Skip / Report) */}
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={onDisconnect}
                id="btn-skip-chatting"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-705 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-white transition-all border border-slate-700/40 active:scale-95"
              >
                <LogOut className="h-3.5 w-3.5" />
                Disconnect / Next
              </button>
              
              <button
                onClick={handleFlagChat}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all border ${
                  isFlagged
                    ? "bg-red-500/20 text-red-300 border-red-500"
                    : "bg-slate-900/30 text-slate-400 hover:text-red-300 hover:border-red-500/30 border-slate-800"
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                {isFlagged ? "Interpreting Report..." : "Flag / Safe Report"}
              </button>
            </div>
          </div>

          {/* Active Chatting Feed (Main Stream) */}
          <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden relative">
            
            {/* Safety Alert (Can close) */}
            {showSafetyBanner && (
              <div className="bg-slate-900/80 border-b border-slate-800/60 p-2 px-4 flex items-center justify-between text-xs text-slate-300">
                <div className="flex items-center gap-2 truncate">
                  <AlertTriangle className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="truncate">Keep it safe! Tap report if stranger becomes inappropriate or demands details.</span>
                </div>
                <button 
                  onClick={() => setShowSafetyBanner(false)} 
                  className="text-slate-500 hover:text-slate-300 pl-2 font-bold"
                >
                  X
                </button>
              </div>
            )}

            {/* Messages Thread Container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => {
                const isMe = msg.senderId === profile.id;
                
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] md:max-w-[70%] ${isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
                  >
                    <span className="text-[10px] font-mono text-slate-500 mb-0.5 px-1.5 uppercase">
                      {isMe ? "You" : msg.senderName}
                    </span>
                    <div
                      className={`rounded-2xl px-4 py-2 text-sm shadow-sm leading-relaxed ${
                        isMe
                          ? "bg-gradient-to-tr from-emerald-500 to-emerald-600 text-slate-950 font-medium rounded-tr-none"
                          : "bg-slate-900 text-slate-100 rounded-tl-none border border-slate-800"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}

              {/* Partner typing state */}
              {partnerTyping && (
                <div className="flex flex-col items-start mr-auto max-w-[70%]">
                  <span className="text-[10px] font-mono text-slate-500 mb-0.5 px-1.5 uppercase">
                    {partner.nickname}
                  </span>
                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 text-slate-400 rounded-2xl rounded-tl-none px-4 py-2.5">
                    <span className="text-xs italic select-none">typing...</span>
                    <div className="flex gap-1 items-center ml-1">
                      <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}

              <div ref={threadEndRef} />
            </div>

            {/* Input & Form Dock */}
            <div className="border-t border-slate-850 p-4 bg-slate-950/80 backdrop-blur-sm relative">
              
              {/* Emoji quick popup tray */}
              {showEmojiPanel && (
                <div className="absolute bottom-[72px] left-4 bg-slate-900 border border-slate-800 p-2 rounded-xl flex gap-1.5 shadow-2xl z-50">
                  {EMOJI_LIST.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => handleAddEmoji(emoji)}
                      className="hover:scale-130 transition-transform p-1 text-lg"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={handleSend} className="flex gap-2 items-center">
                <button
                  type="button"
                  onClick={() => setShowEmojiPanel(!showEmojiPanel)}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 transition-colors ${
                    showEmojiPanel ? "text-emerald-400 border-emerald-500" : "text-slate-300 hover:text-white hover:bg-slate-850"
                  }`}
                >
                  <Smile className="h-5 w-5" />
                </button>
                
                <input
                  type="text"
                  value={inputText}
                  onChange={handleChangeInput}
                  maxLength={500}
                  className="flex-1 min-w-0 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none transition-all font-sans"
                  placeholder={`Chat with ${partner.nickname}...`}
                />

                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send className="h-4.5 w-4.5" />
                </button>
              </form>
            </div>

          </div>

        </div>
      ) : isMatching ? (
        
        /* 2. Case: Matchmaking / Queueing */
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-950 relative overflow-hidden">
          
          {/* Absolute Radar Radiance rings */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
            <div className="absolute h-96 w-96 rounded-full border border-emerald-500 animate-ping" style={{ animationDuration: '3s' }} />
            <div className="absolute h-[500px] w-[500px] rounded-full border border-teal-500/40 animate-pulse" />
          </div>

          <div className="text-center space-y-6 z-10 max-w-sm">
            {/* Spinning Radar */}
            <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500/10 border-2 border-emerald-500/20 shadow-inner">
              <div className="absolute inset-2 rounded-full border border-dashed border-emerald-500/40 animate-spin" style={{ animationDuration: '8s' }} />
              <Loader2 className="h-8 w-8 text-emerald-400 animate-spin" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white tracking-wide font-sans">Scanning Network...</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-mono">
                Matching with candidates. Searching for matching topics first...
              </p>
            </div>

            {/* Interest Tags Summary being parsed */}
            {profile.interests && profile.interests.length > 0 && (
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 space-y-1">
                <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-500">
                  Topic Priorities:
                </span>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {profile.interests.map((interest, key) => (
                    <span key={key} className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-400 border border-emerald-500/10 font-bold">
                      #{interest}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={onStopMatching}
              id="btn-cancel-matching"
              className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-xs font-bold text-white tracking-wide transition-all border border-slate-700/50 active:scale-95 cursor-pointer"
            >
              Cancel Scanning
            </button>
          </div>
        </div>

      ) : (

        /* 3. Case: Idle matching page / Welcome lobby */
        <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-950 overflow-y-auto">
          <div className="w-full max-w-md space-y-6 text-center">
            
            {/* Ambient Illustration / Logo */}
            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-teal-400/20 text-emerald-400 border border-emerald-500/30 shadow-2xl">
              <Radio className="h-10 w-10 animate-pulse" />
              <div className="absolute -top-1.5 -right-1.5 rounded-full bg-emerald-400 p-1 block shadow">
                <Sparkles className="h-3 w-3 text-slate-950" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white font-sans tracking-tight">
                Connect with Nearby Strangers
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed font-sans max-w-sm mx-auto">
                No tracking. No accounts. Simply match anonymously with online conversations and start talking instantly or match similar topics.
              </p>
            </div>

            {/* Action CTA find match */}
            <div className="space-y-2 pt-2">
              <button
                onClick={onStartMatching}
                id="btn-start-matching"
                className="w-full relative overflow-hidden group flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 hover:brightness-110 px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-xl shadow-emerald-500/10 transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
              >
                <Radio className="h-4.5 w-4.5" />
                Find a Chat Partner
              </button>
            </div>

            {/* Direct topic reminder */}
            {profile.interests && profile.interests.length > 0 ? (
              <div className="text-[11px] text-slate-600 font-sans flex items-center justify-center gap-1 flex-wrap">
                Matching with hashtag topics:
                <div className="flex gap-1.5">
                  {profile.interests.slice(0, 3).map((tag, key) => (
                    <span key={key} className="text-emerald-500/80 font-semibold font-mono">#{tag}</span>
                  ))}
                  {profile.interests.length > 3 && (
                    <span className="text-slate-600 font-mono">+{profile.interests.length - 3}</span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 font-sans italic">
                Tip: Add tags to your profile using the top profile selector to prioritize matches!
              </p>
            )}

            {/* Safety advice checkboard */}
            <div className="text-left rounded-2xl border border-slate-900 bg-slate-900/30 p-4 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-400 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-emerald-500" />
                Stranger Safety Principles
              </h4>
              <ul className="space-y-2 text-[11px] text-slate-400 leading-relaxed">
                {SAFETY_TIPS.map((tip, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-emerald-500 font-bold select-none">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
