import React, { useState } from "react";
import { Plus, Compass, Sparkles, Send, Tag, Smile } from "lucide-react";
import { UserProfile, MoodPost } from "../types";

interface DiscoverTabProps {
  profile: UserProfile;
  moodPosts: MoodPost[];
  onPostMood: (text: string, tags: string[], color: string) => void;
  onJoinPeerWithTags: (tags: string[]) => void;
}

const GRADIENT_PRESETS = [
  { name: "Neon Twilight", style: "linear-gradient(135deg, #1e3a8a, #4f46e5)" },
  { name: "Chamomile Moss", style: "linear-gradient(135deg, #0f766e, #10b981)" },
  { name: "Plum Cosmic", style: "linear-gradient(135deg, #581c87, #c084fc)" },
  { name: "Sunset Charcoal", style: "linear-gradient(135deg, #1c1917, #f97316)" },
  { name: "Earthy Warmth", style: "linear-gradient(135deg, #3f2c16, #d97706)" },
];

export default function DiscoverTab({
  profile,
  moodPosts,
  onPostMood,
  onJoinPeerWithTags,
}: DiscoverTabProps) {
  const [text, setText] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [selectedGradient, setSelectedGradient] = useState(GRADIENT_PRESETS[0].style);
  const [isPosting, setIsPosting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedText = text.trim();
    if (!formattedText) return;

    // Parse comma separated tags
    const parsedTags = tagsInput
      .split(",")
      .map(tag => tag.trim().replace("#", ""))
      .filter(tag => tag.length > 0);

    onPostMood(formattedText, parsedTags, selectedGradient);
    
    // Reset form
    setText("");
    setTagsInput("");
    setIsPosting(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 bg-slate-950 font-sans">
      <div className="mx-auto max-w-5xl space-y-6">
        
        {/* Intro Hero Section */}
        <div className="rounded-2xl border border-slate-900 bg-slate-900/10 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Compass className="h-5 w-5 text-sky-400" />
              Discover Mood Board
            </h2>
            <p className="text-xs text-slate-400">
              Publish what you're up to or searching for, and browse thoughts posted by online chatters.
            </p>
          </div>
          
          {!isPosting && (
            <button
              onClick={() => setIsPosting(true)}
              id="btn-trigger-mood"
              className="flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors shadow-lg shadow-sky-500/10 cursor-pointer active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" />
              Post My Mood
            </button>
          )}
        </div>

        {/* Posting Form collapsible */}
        {isPosting && (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 animate-fadeIn"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-sky-400" />
                Publish Anonymous Shout-out
              </h3>
              <button
                type="button"
                onClick={() => setIsPosting(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
            </div>

            {/* Textarea */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">What's on your mind?</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={200}
                required
                className="w-full h-24 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-sm text-white placeholder-slate-600 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all font-sans"
                placeholder="e.g. Sipping tea and listening to lo-fi coding beats. Hit whisper to chat with me about design presets! 🎧☕"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Comma interests tags */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5 text-slate-500" />
                  Topic Tags
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-sky-500 focus:outline-none transition-all"
                  placeholder="e.g. music, coding, design (comma-separated)"
                />
              </div>

              {/* Gradient card style Selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block pb-1">
                  Card Style Gradient
                </label>
                <div className="flex gap-2">
                  {GRADIENT_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setSelectedGradient(preset.style)}
                      title={preset.name}
                      className={`h-7 w-7 rounded-full border transition-all hover:scale-110 ${
                        selectedGradient === preset.style 
                          ? "border-sky-400 scale-110 ring-2 ring-sky-500/20" 
                          : "border-transparent"
                      }`}
                      style={{ background: preset.style }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Form actions */}
            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                type="submit"
                id="btn-submit-mood"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-500 hover:brightness-110 px-5 py-2.5 text-xs font-bold text-slate-950 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Publish Shout-out
              </button>
            </div>
          </form>
        )}

        {/* Mood Board display Section */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Communal Board Feed</h3>
          
          {moodPosts.length === 0 ? (
            <div className="text-center py-16 rounded-2xl border border-slate-900 border-dashed bg-slate-900/10">
              <Compass className="h-10 w-10 text-slate-700 mx-auto mb-2 animate-pulse" />
              <p className="text-sm text-slate-500 italic">Mood board is currently clear.</p>
              <p className="text-xs text-slate-600 mt-1">Be the first to publish a shout-out above!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {moodPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-col justify-between p-5 rounded-2xl border border-slate-800 shadow-lg group hover:border-slate-700 transition-all text-white overflow-hidden relative"
                  style={{ background: post.color }}
                >
                  {/* Subtle noise grid accent inside cards */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

                  <div className="relative space-y-3 z-10">
                    {/* Header */}
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl bg-black/30 p-1.5 rounded-lg select-none text-white">
                        {post.avatar}
                      </span>
                      <div>
                        <h4 className="text-xs font-bold truncate leading-tight">{post.nickname}</h4>
                        <span className="text-[9px] text-white/50 block font-mono">
                          {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    {/* Post Content */}
                    <p className="text-sm font-sans text-slate-100 leading-relaxed font-normal min-h-[48px]">
                      {post.text}
                    </p>

                    {/* Post Tags */}
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {post.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="bg-black/20 text-sky-100 font-mono text-[9px] tracking-wide uppercase px-2 py-0.5 rounded-md border border-white/5 font-semibold"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Operational Footer action */}
                  <div className="mt-4 pt-3 border-t border-white/10 flex justify-end relative z-10">
                    <button
                      onClick={() => onJoinPeerWithTags(post.tags)}
                      id={`btn-whisper-${post.id}`}
                      className="flex items-center gap-1 bg-black/40 hover:bg-black/60 text-white border border-white/10 hover:border-white/20 px-3.5 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer hover:translate-x-0.5 active:scale-95"
                    >
                      <Smile className="h-3.5 w-3.5" />
                      Whisper Chat
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
