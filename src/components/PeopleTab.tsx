import React, { useState, useEffect } from "react";
import { Search, MapPin, MessageSquare, Users, X, Info, HelpCircle, Heart, Compass } from "lucide-react";
import { UserProfile } from "../types";

interface PeopleTabProps {
  profile: UserProfile;
  onJoinPeerWithTags?: (tags: string[]) => void;
  onConnectDirect: (partnerId: string) => void;
  setActiveTab: (tab: "people" | "match" | "chats" | "profile") => void;
}

function WhatsAppRow({
  chatter,
  onSelect,
  onChat
}: {
  chatter: UserProfile;
  onSelect: () => void;
  onChat: (e: React.MouseEvent) => void;
  key?: React.Key;
}) {
  // Grab the primary image or avatar fallback
  const currentImg = chatter.images && chatter.images.length > 0 
    ? chatter.images[0] 
    : (chatter.avatar || "👽");

  const isUrl = currentImg.startsWith("http://") || currentImg.startsWith("https://") || currentImg.includes("/");

  const isOnline = chatter.status !== "idle";

  return (
    <div 
      onClick={onSelect}
      className="flex items-center justify-between p-3 border-b border-slate-900/60 hover:bg-slate-900/30 transition-all cursor-pointer active:bg-slate-900/50"
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        
        {/* Left Side: Circular Avatar / Preset Image */}
        <div className="relative shrink-0">
          <div className="h-11 w-11 rounded-full overflow-hidden border border-slate-800 bg-slate-905 flex items-center justify-center shadow-inner">
            {isUrl ? (
              <img 
                src={currentImg} 
                alt={`${chatter.nickname} profile`} 
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-xl select-none">{currentImg}</span>
            )}
          </div>
          
          {/* WhatsApp green active badge */}
          <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-slate-950 ${
            chatter.status === "chatting" 
              ? "bg-purple-500" 
              : chatter.status === "matching" 
              ? "bg-sky-400 animate-pulse" 
              : "bg-emerald-500"
          }`} title={`Status: ${chatter.status}`} />
        </div>

        {/* Middle Area: Nickname and snippet info */}
        <div className="min-w-0 pr-2">
          <div className="flex items-center gap-1.5 mb-0.5">
            <h4 className="text-xs font-bold text-white tracking-wide truncate max-w-[140px] sm:max-w-[200px]">
              {chatter.nickname}
            </h4>
            <span className="text-[9px] bg-slate-900 px-1 py-0.5 rounded text-slate-400 scale-90 font-mono">
              {chatter.gender === "male" ? "♂️" : "♀️"}
            </span>
          </div>
          
          {/* Two-line snippet: Preferences/Bio */}
          <p className="text-[11px] text-slate-400 truncate max-w-[240px] sm:max-w-md italic">
            {chatter.bio ? `“${chatter.bio}”` : (chatter.interests && chatter.interests.length > 0 ? `#${chatter.interests.join(" #")}` : "No bio submitted yet")}
          </p>
        </div>

      </div>

      {/* Right Side: Distance, and Chat Direct Button */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right hidden sm:block">
          <span className="text-[10px] text-slate-500 block font-mono">
            {chatter.calculatedDistance !== undefined ? (
              chatter.calculatedDistance < 1 
                ? `${(chatter.calculatedDistance * 1000).toFixed(0)}m`
                : `${chatter.calculatedDistance.toFixed(1)} km`
            ) : "Unknown"}
          </span>
          <span className="text-[8px] text-slate-550 uppercase tracking-wildest font-semibold font-mono block">
            {chatter.status === "chatting" ? "In Chat" : "Available"}
          </span>
        </div>

        {/* Explicit direct chat button */}
        <button
          onClick={onChat}
          className="bg-emerald-550 hover:bg-emerald-500 active:scale-95 transition-all text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5"
          title={`Direct chat with ${chatter.nickname}`}
        >
          <MessageSquare className="h-3 w-3 shrink-0 text-slate-950 font-bold" />
          <span>Chat</span>
        </button>
      </div>

    </div>
  );
}

// Full Public Information Details Modal
interface ProfileModalProps {
  chatter: UserProfile;
  onClose: () => void;
  onChat: () => void;
}

function ChatterDetailsModal({ chatter, onClose, onChat }: ProfileModalProps) {
  // Grab all images, falling back to avatars
  const imagesList = chatter.images && chatter.images.length > 0 
    ? chatter.images 
    : (chatter.avatar ? [chatter.avatar] : ["👽"]);

  const [activeImgIndex, setActiveImgIndex] = useState(0);

  const activeImg = imagesList[activeImgIndex];
  const isUrl = activeImg.startsWith("http://") || activeImg.startsWith("https://") || activeImg.includes("/");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-900 bg-slate-950 p-5 space-y-4 shadow-2xl overflow-y-auto max-h-[90vh]">
        
        {/* Top bar */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-900">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-emerald-400" />
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 font-mono">
              Public Profile Information
            </h3>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Carousel Area */}
        <div className="relative aspect-square w-full rounded-xl overflow-hidden border border-slate-900 bg-slate-900/40 flex items-center justify-center">
          {isUrl ? (
            <img 
              src={activeImg} 
              alt={`${chatter.nickname}`} 
              className="h-full w-full object-cover transition-all"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="text-7xl select-none">{activeImg}</span>
          )}

          {/* Indicators overlay if multiple */}
          {imagesList.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1 bg-black/50 px-2.5 py-1 rounded-md">
              {imagesList.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImgIndex(idx)}
                  className={`h-1.5 w-1.5 rounded-full transition-all ${idx === activeImgIndex ? "bg-emerald-400" : "bg-slate-500"}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Mini Thumbnail Gallery Grid if multiple images */}
        {imagesList.length > 1 && (
          <div className="grid grid-cols-5 gap-1.5 justify-center py-1">
            {imagesList.map((img, idx) => {
              const thIsUrl = img.startsWith("http://") || img.startsWith("https://") || img.includes("/");
              return (
                <button
                  key={idx}
                  onClick={() => setActiveImgIndex(idx)}
                  className={`aspect-square rounded-lg overflow-hidden border bg-slate-900 flex items-center justify-center text-lg select-none transition-all ${
                    idx === activeImgIndex ? "border-emerald-500 ring-1 ring-emerald-500" : "border-slate-850 hover:border-slate-705"
                  }`}
                >
                  {thIsUrl ? (
                    <img 
                      src={img} 
                      alt="thumbnail" 
                      className="h-full w-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span>{img}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Profile Stats Meta info details */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-white leading-none">
                {chatter.nickname}
              </h2>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                Auth: {chatter.authMethod === "google" ? "Verified Google Account ✔️" : "Anonymous Guest"}
              </span>
            </div>

            {/* Simulated distance coordinates badge */}
            {chatter.calculatedDistance !== undefined && (
              <div className="flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 shadow-sm shrink-0">
                <MapPin className="h-3 w-3 text-emerald-400" />
                <span>
                  {chatter.calculatedDistance < 1 
                    ? `${(chatter.calculatedDistance * 1000).toFixed(0)}m`
                    : `${chatter.calculatedDistance.toFixed(1)} km`
                  } away
                </span>
              </div>
            )}
          </div>

          {/* Quote Biography block section */}
          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-900/60 font-sans text-xs text-slate-300 italic leading-relaxed">
            {chatter.bio ? `“${chatter.bio}”` : "“No custom bio has been set by this chatter yet.”"}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-sans pb-1">
            <div className="bg-slate-900/25 p-2 rounded-lg border border-slate-900 flex flex-col">
              <span className="text-slate-550 font-bold text-[9px] uppercase tracking-wider">Gender Identity</span>
              <span className="text-slate-200 mt-0.5">
                {chatter.gender === "male" ? "♂️ Male Profile" : "♀️ Female Profile"}
              </span>
            </div>
            <div className="bg-slate-900/25 p-2 rounded-lg border border-slate-900 flex flex-col">
              <span className="text-slate-550 font-bold text-[9px] uppercase tracking-wider">Interested In</span>
              <span className="text-slate-200 mt-0.5">
                {chatter.interestedIn === "both" ? "🚻 Men & Women" : chatter.interestedIn === "male" ? "♂️ Men Only" : "♀️ Women Only"}
              </span>
            </div>
          </div>

          {/* Hashtag interests tags */}
          {chatter.interests && chatter.interests.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-550 block font-mono">
                Interests & Subculture Hashtags
              </span>
              <div className="flex flex-wrap gap-1">
                {chatter.interests.map((tag, i) => (
                  <span
                    key={tag + i}
                    className="bg-slate-900 font-mono text-[9px] text-slate-300 font-bold px-2 py-0.5 rounded border border-slate-800"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Action trigger */}
        <button
          onClick={() => {
            onChat();
            onClose();
          }}
          className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 active:scale-97 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition-all font-sans cursor-pointer mt-2"
        >
          <MessageSquare className="h-4 w-4" />
          Send Direct Message Chat
        </button>

      </div>
    </div>
  );
}

export default function PeopleTab({
  profile,
  onJoinPeerWithTags,
  onConnectDirect,
  setActiveTab,
}: PeopleTabProps) {
  const [people, setPeople] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChatter, setSelectedChatter] = useState<UserProfile | null>(null);

  const fetchPeople = async () => {
    try {
      const res = await fetch("/api/people");
      if (res.ok) {
        const data = await res.json();
        // Exclude self cleanly
        const filtered = (data.people || []).filter((p: UserProfile) => p.id !== profile.id);
        setPeople(filtered);
      }
    } catch (e) {
      console.error("Failed to load online people list:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPeople();
    const interval = setInterval(fetchPeople, 4000);
    return () => clearInterval(interval);
  }, [profile.id]);

  function getDistance(lat1?: number, lon1?: number, lat2?: number, lon2?: number): number {
    if (lat1 === undefined || lon1 === undefined || lat2 === undefined || lon2 === undefined) {
      return 9999;
    }
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  const viewerGender = profile.gender || "male";
  const viewerPref = profile.interestedIn || "female";
  const viewerLat = profile.latitude !== undefined ? profile.latitude : 37.7749;
  const viewerLon = profile.longitude !== undefined ? profile.longitude : -122.4194;

  const filteredPeople = React.useMemo(() => {
    // 1. Process and filter list
    const processed = people.filter(p => {
      // Never show yourself
      if (p.id === profile.id) return false;

      // Only show online users (isLoggedIn true or default true)
      if (p.isLoggedIn === false) return false;

      // Rule B: "but if the gender is male and they are interested in male then their profile should visible in for only males."
      if (p.gender === "male" && p.interestedIn === "male") {
        if (viewerGender !== "male") return false;
      }

      // Rule A: "If the profile gender is male then people tab should list out all the female profile available positioned based on distance"
      if (viewerGender === "male") {
        if (viewerPref === "female") {
          if (p.gender !== "female") return false;
        } else if (viewerPref === "male") {
          if (p.gender !== "male") return false;
        }
      } else if (viewerGender === "female") {
        // Reciprocal matching
        if (viewerPref === "male") {
          if (p.gender !== "male") return false;
        } else if (viewerPref === "female") {
          if (p.gender !== "female") return false;
        }
      }

      // Live search input filtering (matches name, hashtags or bio keyword)
      if (searchQuery.trim()) {
        const queryTerm = searchQuery.toLowerCase();
        const matchesNick = p.nickname.toLowerCase().includes(queryTerm);
        const matchesBio = (p.bio || "").toLowerCase().includes(queryTerm);
        const matchesTags = (p.interests || []).some(t => t.toLowerCase().includes(queryTerm));

        if (!matchesNick && !matchesBio && !matchesTags) {
          return false;
        }
      }

      return true;
    });

    // 2. Add coordinates and calculate distance
    const withDistance = processed.map(p => {
      const pLat = p.latitude !== undefined ? p.latitude : 37.7749 + (parseInt(p.id.replace(/\D/g, "") || "5") * 0.007);
      const pLon = p.longitude !== undefined ? p.longitude : -122.4194 - (parseInt(p.id.replace(/\D/g, "") || "3") * 0.005);
      
      const dist = getDistance(viewerLat, viewerLon, pLat, pLon);
      return {
        ...p,
        calculatedDistance: dist
      };
    });

    // 3. Sort by distance (continuous layout from near to extreme distance, with no limits!)
    return [...withDistance].sort((a, b) => a.calculatedDistance - b.calculatedDistance);
  }, [people, profile.id, viewerGender, viewerPref, viewerLat, viewerLon, searchQuery]);

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 bg-slate-950 font-sans pb-24">
      <div className="mx-auto max-w-2xl space-y-4">
        
        {/* Simple Search bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-900 rounded-xl py-2 px-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-sans"
            placeholder="Search contacts..."
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {/* List of Chatters styled exactly like WhatsApp chat log */}
        <div className="bg-slate-900/10 border border-slate-900 rounded-xl divide-y divide-slate-900 overflow-hidden shadow">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-2">
              <span className="h-5 w-5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
              <p className="text-[11px] text-slate-500 font-mono">Loading active contacts...</p>
            </div>
          ) : filteredPeople.length === 0 ? (
            <div className="text-center py-16 px-4">
              <Users className="h-6 w-6 text-slate-800 mx-auto mb-2 animate-pulse" />
              <p className="text-xs text-slate-500 italic">No chat profiles matched the query.</p>
            </div>
          ) : (
            filteredPeople.map((chatter) => (
              <WhatsAppRow
                key={chatter.id}
                chatter={chatter}
                onSelect={() => setSelectedChatter(chatter)}
                onChat={(e) => {
                  e.stopPropagation(); // prevent opening details modal
                  onConnectDirect(chatter.id);
                }}
              />
            ))
          )}
        </div>

      </div>

      {/* Public Profile Detail Overlay Modal */}
      {selectedChatter && (
        <ChatterDetailsModal
          chatter={selectedChatter}
          onClose={() => setSelectedChatter(null)}
          onChat={() => onConnectDirect(selectedChatter.id)}
        />
      )}
    </div>
  );
}
