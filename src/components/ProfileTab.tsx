import React, { useState } from "react";
import { Check, Plus, X, Tag, Mail, LogOut, ShieldAlert, Sparkles, User, Info, MapPin, Image as ImageIcon, Trash2 } from "lucide-react";
import { UserProfile } from "../types";

interface ProfileTabProps {
  profile: UserProfile;
  onSave: (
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
  ) => void;
  onSignOut: () => void;
}

const AVATAR_PRESETS = [
  "👽", "🦁", "🦊", "🐼", "🦄", "☕", "🎮", "🎸", "🍕", "🌴", 
  "⚡", "🎨", "🚀", "🎭", "🎧", "👾", "🌙", "🌊", "🍄", "🍿"
];

const SUGGESTED_INTERESTS = [
  "Coding", "Gaming", "Anime", "Music", "Films", "Books", 
  "Tech", "Art", "Sports", "Nature", "Lo-fi", "Coffee"
];

const PORTRAIT_PRESETS = [
  { label: "Cozy Space Loft", url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400&q=80&auto=format&fit=crop" },
  { label: "Lofi Neon Street", url: "https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?w=400&q=80&auto=format&fit=crop" },
  { label: "Aesthetic Cafe", url: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&q=80&auto=format&fit=crop" },
  { label: "Quiet Library", url: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=400&q=80&auto=format&fit=crop" }
];

export default function ProfileTab({
  profile,
  onSave,
  onSignOut,
}: ProfileTabProps) {
  const [nickname, setNickname] = useState(profile.nickname);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [interests, setInterests] = useState<string[]>(profile.interests || []);
  const [gender, setGender] = useState<"male" | "female">(profile.gender || "male");
  const [interestedIn, setInterestedIn] = useState<"male" | "female" | "both">(profile.interestedIn || "female");
  const [latitude, setLatitude] = useState<number | undefined>(profile.latitude || 37.7749);
  const [longitude, setLongitude] = useState<number | undefined>(profile.longitude || -122.4194);
  const [bio, setBio] = useState(profile.bio || "");
  const [images, setImages] = useState<string[]>(profile.images || (profile.avatar ? [profile.avatar] : []));
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [newTag, setNewTag] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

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

  const handleAddImage = (img: string) => {
    const trimmed = img.trim();
    if (trimmed && !images.includes(trimmed)) {
      setImages([...images, trimmed]);
    }
    setCustomImageUrl("");
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    const finalNickname = nickname.trim() || `Stranger#${Math.floor(1000 + Math.random() * 9000)}`;
    onSave(
      finalNickname, 
      avatar, 
      interests, 
      profile.email, 
      profile.authMethod, 
      true,
      gender,
      interestedIn,
      latitude,
      longitude,
      bio,
      images
    );
    
    setSuccessMsg("✨ Profile changes saved and synchronized successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-950 font-sans">
      <div className="mx-auto max-w-2xl space-y-6">
        
        {/* Profile Card Intro info header */}
        <div className="rounded-2xl border border-slate-900 bg-slate-900/10 p-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-4xl bg-slate-950 p-3 rounded-2xl border border-slate-800 shadow-lg select-none">
              {avatar}
            </span>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-1.5 leading-none">
                {profile.nickname}
              </h2>
              <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-1">
                <Mail className="h-3 w-3 text-emerald-400" />
                {profile.email || "guest@strangerchat.com"} • {profile.authMethod === "google" ? "Google Mail" : "Guest Session"}
              </p>
            </div>
          </div>

          <button
            onClick={onSignOut}
            id="btn-profile-sign-out"
            className="flex items-center gap-1.5 rounded-xl border border-slate-850 bg-slate-900/50 hover:bg-slate-805 text-xs font-semibold text-slate-300 hover:text-white px-4 py-2 transition-all cursor-pointer active:scale-95"
          >
            <LogOut className="h-3.5 w-3.5 text-red-400" />
            Sign Out Session
          </button>
        </div>

        {/* Success Notice */}
        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400 animate-fadeIn">
            {successMsg}
          </div>
        )}

        {/* Input Details */}
        <div className="rounded-2xl border border-slate-900 bg-slate-900/20 p-5 space-y-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <User className="h-4 w-4 text-emerald-400" />
            Profile Preferences Settings
          </h3>

          {/* Nickname Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Chat Nickname
            </label>
            <input
              type="text"
              maxLength={24}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-sans"
              placeholder="Set character nickname..."
            />
          </div>

          {/* New Feature: Multiple Profile Images Album */}
          <div className="space-y-3.5 border-t border-slate-900 pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-emerald-400" />
                My Profile Images Album ({images.length})
              </label>
              <span className="text-[10px] text-slate-500 font-mono">
                Supports multiple photos or emojis
              </span>
            </div>

            {/* Current album grid list */}
            {images.length === 0 ? (
              <div className="rounded-xl border border-slate-900 border-dashed bg-slate-950 p-4 text-center">
                <p className="text-xs text-slate-500 italic">No custom images added. Please add some below!</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 p-3 rounded-xl border border-slate-900 bg-slate-950">
                {images.map((img, i) => {
                  const isUrl = img.startsWith("http://") || img.startsWith("https://") || img.includes("/");
                  return (
                    <div key={img + i} className="group relative aspect-square rounded-lg overflow-hidden border border-slate-850 hover:border-slate-700 transition-all flex items-center justify-center bg-slate-900">
                      {isUrl ? (
                        <img 
                          src={img} 
                          alt="Profile representation" 
                          className="h-full w-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="text-3xl select-none">{img}</span>
                      )}
                      
                      {/* Delete Overlay */}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(i)}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-red-400 font-bold hover:text-white"
                        title="Remove image"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Custom URL pasting adder */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-505 uppercase tracking-wider block">Add Custom Photo or Emoji:</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-700 focus:border-emerald-500 focus:outline-none transition-all font-sans"
                  placeholder="Paste picture URL or type an emoji here..."
                />
                <button
                  type="button"
                  onClick={() => handleAddImage(customImageUrl)}
                  className="rounded-xl bg-slate-800 hover:bg-slate-750 px-4 text-xs text-white transition-colors flex items-center gap-1 font-semibold"
                >
                  <Plus className="h-3.5 w-3.5 text-emerald-400" />
                  Add Photo
                </button>
              </div>

              {/* Presets Grid */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] text-slate-500 font-mono block">Quick Add Premium Photo Presets:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PORTRAIT_PRESETS.map((preset) => {
                    const isSelected = images.includes(preset.url);
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => handleAddImage(preset.url)}
                        disabled={isSelected}
                        className={`group relative rounded-xl border p-1 bg-slate-900 flex items-center gap-2 overflow-hidden hover:bg-slate-850 transition-all text-left ${
                          isSelected ? "border-emerald-500/30 opacity-40 cursor-not-allowed" : "border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <img 
                          src={preset.url} 
                          alt={preset.label} 
                          className="h-7 w-7 rounded-lg object-cover" 
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[10px] font-sans font-medium text-slate-300 leading-tight block truncate pr-1">
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Biography Bio Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Biography / Bio
            </label>
            <textarea
              rows={3}
              maxLength={200}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-sans resize-none"
              placeholder="Tell other chatters a bit about yourself (max 200 characters)..."
            />
          </div>

          {/* Gender & Interest Preferences Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Your Gender
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender("male")}
                  className={`rounded-xl py-2.5 text-xs font-semibold border transition-all ${
                    gender === "male"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900"
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender("female")}
                  className={`rounded-xl py-2.5 text-xs font-semibold border transition-all ${
                    gender === "female"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900"
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Interested In
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setInterestedIn("male")}
                  className={`rounded-xl py-2.5 text-[11px] font-semibold border transition-all ${
                    interestedIn === "male"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900"
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setInterestedIn("female")}
                  className={`rounded-xl py-2.5 text-[11px] font-semibold border transition-all ${
                    interestedIn === "female"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900"
                  }`}
                >
                  Female
                </button>
                <button
                  type="button"
                  onClick={() => setInterestedIn("both")}
                  className={`rounded-xl py-2.5 text-[11px] font-semibold border transition-all ${
                    interestedIn === "both"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900"
                  }`}
                >
                  Both
                </button>
              </div>
            </div>
          </div>

          {/* Real User Location Section */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-emerald-450" />
              Your Live Location
            </label>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="text-[11px] font-mono text-slate-400">
                  {latitude && longitude ? (
                    <span>
                      GPS Coordinates: <span className="text-emerald-400 font-bold">{latitude.toFixed(5)}° N</span>, <span className="text-emerald-400 font-bold">{longitude.toFixed(5)}° W</span>
                    </span>
                  ) : (
                    <span className="text-slate-500 italic">No GPS coordinates locked yet</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition(
                        (pos) => {
                          setLatitude(pos.coords.latitude);
                          setLongitude(pos.coords.longitude);
                        },
                        (err) => {
                          console.error("GPS error", err);
                          alert("Failed to retrieve your device's GPS coordinates. Please ensure you grant location access.");
                        },
                        { enableHighAccuracy: true }
                      );
                    } else {
                      alert("Geolocation is not supported by your browser.");
                    }
                  }}
                  className="w-full sm:w-auto text-[10px] font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3.5 py-1.5 rounded-lg transition-transform active:scale-95 flex items-center justify-center gap-1"
                >
                  <MapPin className="h-3 w-3" />
                  Detect Location
                </button>
              </div>
            </div>
          </div>

          {/* Avatar preset grid selector */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Avatar preset selector
              </label>
              <span className="text-xs bg-slate-950 px-2.5 py-0.5 rounded text-emerald-400 font-mono font-bold leading-none">
                {avatar}
              </span>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              {AVATAR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAvatar(preset)}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-xl transition-all hover:scale-115 ${
                    avatar === preset
                      ? "bg-emerald-500/20 border border-emerald-500 shadow"
                      : "hover:bg-slate-900 border border-transparent"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Interests matching manager */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Matchmaking Interests (Prioritized matching criteria)
            </label>
            <p className="text-[11px] text-slate-500">
              Other chatters sharing these hashtag matching interest topics are connected to you first!
            </p>

            {/* Tags area */}
            <div className="flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              {interests.length === 0 ? (
                <span className="text-xs text-slate-600 italic">No custom matching hashtags specified yet.</span>
              ) : (
                interests.map((tag, i) => (
                  <span
                    key={tag + i}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 text-xs text-emerald-300 font-medium"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveInterest(i)}
                      className="text-slate-400 hover:text-red-400 transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Manual add matching hashtags */}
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
                placeholder="Type tag and press enter (e.g. lofi, anime)..."
              />
              <button
                type="button"
                onClick={() => handleAddInterest(newTag)}
                className="flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-750 px-3.5 text-white transition-colors"
                id="btn-add-profile-tag"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* presets suggested list */}
            <div className="flex flex-wrap gap-1 py-1">
              <span className="text-[10px] text-slate-600 font-mono self-center mr-1">Suggested topics:</span>
              {SUGGESTED_INTERESTS.filter(tag => !interests.some(t => t.toLowerCase() === tag.toLowerCase())).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleAddInterest(tag)}
                  className="rounded bg-slate-900 border border-slate-850 px-2 py-0.5 text-[10px] font-medium text-slate-400 hover:border-slate-700 hover:text-slate-200 transition-all font-sans"
                >
                  +{tag}
                </button>
              ))}
            </div>

          </div>

          {/* Action buttons */}
          <div className="flex justify-end pt-4 border-t border-slate-900">
            <button
              onClick={handleSave}
              id="btn-commit-profile"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-6 py-3 text-xs font-bold text-slate-950 transition-colors shadow-lg shadow-emerald-500/10 active:scale-95 cursor-pointer"
            >
              <Check className="h-4 w-4" />
              Save Preference Settings
            </button>
          </div>

        </div>

        {/* Security / System policy guidelines */}
        <div className="rounded-2xl border border-slate-900 bg-slate-900/10 p-5 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-405 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-emerald-400" />
            Moderation Policy Guidelines
          </h4>
          <p className="text-[11px] text-slate-500 leading-relaxed leading-normal">
            To enforce high quality conversations: advertising, solicitation, bot scripts, harassment, or verbal abuse triggers automatic blacklisting of client ID across our routing relays. Please be polite and keep the community comfortable.
          </p>
        </div>

      </div>
    </div>
  );
}
