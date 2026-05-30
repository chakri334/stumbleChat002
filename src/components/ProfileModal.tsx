import { useState } from "react";
import { Check, X, Plus } from "lucide-react";
import { UserProfile } from "../types";

interface ProfileModalProps {
  profile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onSave: (nickname: string, avatar: string, interests: string[]) => void;
}

const AVATAR_PRESETS = [
  "👽", "🦁", "🦊", "🐼", "🦄", "☕", "🎮", "🎸", "🍕", "🌴", 
  "⚡", "🎨", "🚀", "🎭", "🎧", "👾", "🌙", "🌊", "🍄", "🍿"
];

const SUGGESTED_INTERESTS = [
  "Coding", "Gaming", "Anime", "Music", "Films", "Books", 
  "Tech", "Art", "Sports", "Nature", "Lo-fi", "Coffee"
];

export default function ProfileModal({
  profile,
  isOpen,
  onClose,
  onSave,
}: ProfileModalProps) {
  const [nickname, setNickname] = useState(profile.nickname);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [newTag, setNewTag] = useState("");

  if (!isOpen) return null;

  const handleAddInterest = (tag: string) => {
    const formatted = tag.trim();
    if (formatted && !interests.some(t => t.toLowerCase() === formatted.toLowerCase())) {
      setInterests([...interests, formatted]);
    }
    setNewTag("");
  };

  const handleRemoveInterest = (indexToRemove: number) => {
    setInterests(interests.filter((_, i) => i !== indexToRemove));
  };

  const handleSave = () => {
    const finalNickname = nickname.trim() || `Stranger#${Math.floor(1000 + Math.random() * 9000)}`;
    onSave(finalNickname, avatar, interests);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl transition-all">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-6 py-4">
          <h2 className="text-lg font-semibold text-white">Customize Chat Profile</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5">
          {/* Nickname Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Nickname
            </label>
            <input
              type="text"
              maxLength={24}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-sans"
              placeholder="Enter your anonymous handle..."
            />
          </div>

          {/* Avatar Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Avatar Emoji
              </label>
              <span className="text-sm bg-slate-950 px-1.5 py-0.5 rounded text-emerald-400 font-mono">
                {avatar}
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1.5 rounded-xl border border-slate-800/80 bg-slate-950 p-2.5">
              {AVATAR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  onClick={() => setAvatar(preset)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-lg transition-transform hover:scale-125 hover:rotate-6 ${
                    avatar === preset
                      ? "bg-emerald-500/20 border border-emerald-500 shadow"
                      : "hover:bg-slate-850"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Interests Tag Manager */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Matchmaking Interests (Topic-based Matching)
            </label>
            <p className="text-[11px] text-slate-400">
              The matching engine connects users sharing tags first!
            </p>

            {/* Tags Box */}
            <div className="flex flex-wrap gap-1.5 max-h-[85px] overflow-y-auto rounded-xl border border-slate-800/80 bg-slate-950 p-2.5">
              {interests.length === 0 ? (
                <span className="text-xs text-slate-600 italic">No custom interests matching any topic.</span>
              ) : (
                interests.map((tag, i) => (
                  <span
                    key={tag + i}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 text-xs text-emerald-300 font-medium"
                  >
                    #{tag}
                    <button
                      onClick={() => handleRemoveInterest(i)}
                      className="text-slate-400 hover:text-red-400 transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Custom Tag Input */}
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={15}
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddInterest(newTag);
                  }
                }}
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white placeholder-slate-700 focus:border-emerald-500 focus:outline-none transition-all"
                placeholder="Add custom topic (e.g. tech, cooking)"
              />
              <button
                type="button"
                onClick={() => handleAddInterest(newTag)}
                className="flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 px-3 text-white transition-colors"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1 py-1">
              <span className="text-[10px] text-slate-500 font-mono self-center mr-1">Suggestions:</span>
              {SUGGESTED_INTERESTS.filter(tag => !interests.some(t => t.toLowerCase() === tag.toLowerCase())).slice(0, 7).map((tag) => (
                <button
                  key={tag}
                  id={`preset-${tag}`}
                  onClick={() => handleAddInterest(tag)}
                  className="rounded bg-slate-850 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-slate-200 transition-all font-sans"
                >
                  +{tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Primary Save Button */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-800/80 px-6 py-4 bg-slate-950/40">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-800 hover:bg-slate-800 px-4 py-2 text-xs text-slate-300 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            id="btn-save-profile"
            className="flex items-center justify-center gap-1 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-5 py-2 text-xs font-semibold text-slate-950 transition-colors shadow-lg shadow-emerald-500/10 active:scale-95"
          >
            <Check className="h-4 w-4" />
            Apply Settings
          </button>
        </div>
      </div>
    </div>
  );
}
