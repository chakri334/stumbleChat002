import { Sparkles, Edit2, Radio, MessageSquare, Compass, ShieldAlert, Users, User } from "lucide-react";
import { UserProfile } from "../types";

interface HeaderProps {
  profile: UserProfile;
  stats: {
    onlineCount: number;
    inQueueCount: number;
    chattingCount: number;
  };
  activeTab: "people" | "match" | "chats" | "profile";
  setActiveTab: (tab: "people" | "match" | "chats" | "profile") => void;
  onEditProfile: () => void;
}

export default function Header({
  profile,
  activeTab,
  setActiveTab,
  onEditProfile,
}: Omit<HeaderProps, "stats">) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-900 bg-slate-900/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        
        {/* Logo and App Title */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 text-white shadow shadow-emerald-500/10">
            <Radio className="h-4.5 w-4.5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-bold tracking-tight text-white font-sans">
                StrangerChat
              </h1>
              <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-400 uppercase tracking-wider border border-emerald-500/20">
                Live
              </span>
            </div>
          </div>
        </div>

        {/* User Identity and Tab Trigger */}
        <div className="flex items-center gap-3">
          <button
            onClick={onEditProfile}
            id="btn-edit-profile-trigger"
            className="group flex items-center gap-1.5 rounded-lg bg-slate-850 hover:bg-slate-800 px-2.5 py-1 text-xs text-slate-200 transition-all border border-slate-805"
          >
            <span className="text-sm select-none">{profile.avatar || "👽"}</span>
            <span className="truncate max-w-[100px] font-semibold group-hover:text-white">
              {profile.nickname}
            </span>
            <Edit2 className="h-3 w-3 opacity-60 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
      </div>
    </header>
  );
}
