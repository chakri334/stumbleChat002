import React, { useState } from "react";
import { Radio, Sparkles, LogIn, ArrowRight, UserCheck, Shield, HelpCircle, Mail, Key } from "lucide-react";
import { UserProfile } from "../types";

interface SignInProps {
  onSignInComplete: (profile: {
    nickname: string;
    avatar: string;
    interests: string[];
    email: string;
    authMethod: "google" | "guest";
  }) => void;
}

export default function SignIn({ onSignInComplete }: SignInProps) {
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [customEmail, setCustomEmail] = useState("");
  const [customName, setCustomName] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);

  // Simulated Google Accounts preset
  const PRESET_ACCOUNTS = [
    { name: "Venkat Kalyan", email: "venkatkalyan334@gmail.com", avatar: "👨‍💻" },
    { name: "Kalyan Kumar", email: "kalyan.kumar@gmail.com", avatar: "☕" }
  ];

  const handleSelectPreset = (acc: typeof PRESET_ACCOUNTS[0]) => {
    setIsConnecting(true);
    setTimeout(() => {
      onSignInComplete({
        nickname: acc.name,
        avatar: acc.avatar,
        interests: ["Coding", "Tech", "Music"],
        email: acc.email,
        authMethod: "google"
      });
      setIsConnecting(false);
    }, 1200);
  };

  const handleCustomGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail || !customName) return;

    setIsConnecting(true);
    setTimeout(() => {
      onSignInComplete({
        nickname: customName,
        avatar: "🚀",
        interests: ["Gaming", "Lo-fi"],
        email: customEmail,
        authMethod: "google"
      });
      setIsConnecting(false);
    }, 1200);
  };

  const handleGuestSignIn = () => {
    setIsConnecting(true);
    setTimeout(() => {
      // Helper arrays for guest nicknames
      const ADJS = ["Silent", "Cozy", "Chill", "Neon", "Cosmic", "Mellow"];
      const COUNTERPARTS = ["Panda", "Fox", "Explorer", "Coder", "Nomad", "Gamer"];
      const AVATARS = ["👽", "🦁", "🦊", "🐼", "🦄", "☕", "🎮", "🎸"];

      const name = `${ADJS[Math.floor(Math.random() * ADJS.length)]}${COUNTERPARTS[Math.floor(Math.random() * COUNTERPARTS.length)]}`;
      const av = AVATARS[Math.floor(Math.random() * AVATARS.length)];

      onSignInComplete({
        nickname: name,
        avatar: av,
        interests: ["Gaming", "Music"],
        email: `${name.toLowerCase()}@guest.strangerchat.com`,
        authMethod: "guest"
      });
      setIsConnecting(false);
    }, 800);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(16,185,129,0.06),transparent)] pointer-events-none" />

      <div className="relative w-full max-w-md p-6 rounded-3xl border border-slate-900 bg-slate-900/40 backdrop-blur-md shadow-2xl space-y-8">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-xl shadow-emerald-500/10">
            <Radio className="h-7 w-7 animate-pulse text-slate-950" />
            <div className="absolute -top-1.5 -right-1.5 rounded-full bg-emerald-400 p-1 block shadow">
              <Sparkles className="h-3 w-3 text-slate-950" />
            </div>
          </div>
          
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-white font-sans">
              StrangerChat
            </h1>
            <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
              Meet new people, talk with strangers, join interest lobbies. No phone number or credit card required.
            </p>
          </div>
        </div>

        {/* Primary Sign-In Actions */}
        <div className="space-y-3.5">
          
          {/* Sign in with Google (Interactive wrapper button) */}
          <button
            onClick={() => setShowGoogleModal(true)}
            id="btn-google-login"
            className="w-full flex items-center justify-center gap-3 rounded-2xl bg-white text-slate-950 hover:bg-slate-100 transition-all font-semibold text-xs uppercase tracking-wider py-4 shadow-lg shadow-white/5 active:scale-95 cursor-pointer"
          >
            {/* Minimal Custom Google Logo constructed of raw divs */}
            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-extrabold text-blue-600 font-mono select-none">
              G
            </div>
            Sign in with Google
          </button>

          {/* Sign in as Guest */}
          <button
            onClick={handleGuestSignIn}
            disabled={isConnecting}
            id="btn-guest-login"
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-805 text-slate-200 hover:text-white transition-all font-semibold text-xs uppercase tracking-wider py-4 border border-slate-800 active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <LogIn className="h-4 w-4 text-emerald-400" />
            {isConnecting ? "Negotiating Handshake..." : "Sign in as Guest"}
          </button>
        </div>

        {/* Safety Assurances */}
        <div className="rounded-2xl border border-slate-900 bg-slate-900/20 p-4 space-y-3.5">
          <div className="flex gap-2.5">
            <Shield className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-300">Privacy First Principle</h4>
              <p className="text-[10px] text-slate-500 leading-normal">
                Credentials are only used to synchronize profile nicknames and avatars. All communications inside direct chat streams and public group lounges remain completely ephemeral.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[10px] text-slate-600 font-mono">
          StrangerChat Web Client v4.0.0 • Connected safely as Guest or Verified partner
        </p>
      </div>

      {/* Stunning Google Account Selection Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
            
            {/* Modal Header */}
            <div className="bg-slate-950 p-6 text-center border-b border-slate-800/80 space-y-2">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-900 font-bold select-none text-md">
                G
              </div>
              <h3 className="text-sm font-extrabold text-white">Sign-in with Google</h3>
              <p className="text-[11px] text-slate-400">Choose an account to continue to StrangerChat</p>
            </div>

            {/* List accounts */}
            <div className="p-4 space-y-2">
              {PRESET_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  disabled={isConnecting}
                  onClick={() => handleSelectPreset(acc)}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-slate-850 active:scale-[0.98] transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl shrink-0 select-none">{acc.avatar}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-white truncate">{acc.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{acc.email}</div>
                    </div>
                  </div>
                  <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                </button>
              ))}

              <div className="text-center py-2 text-[10px] uppercase font-mono font-bold text-slate-500">
                — Or Connect Custom Account —
              </div>

              {/* Custom Google Account Form */}
              <form onSubmit={handleCustomGoogleSubmit} className="space-y-2.5">
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-600" />
                  <input
                    type="email"
                    required
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none transition-all"
                    placeholder="Enter email address..."
                  />
                </div>
                <div className="relative">
                  <Key className="absolute left-3.5 top-3 h-4 w-4 text-slate-600" />
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none transition-all"
                    placeholder="Your Full Name..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isConnecting || !customEmail || !customName}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 text-xs font-bold py-3 transition-colors uppercase tracking-wider shadow"
                >
                  Authorize Connection
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-950 p-4 border-t border-slate-800/80 flex justify-center">
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                className="text-[11px] font-mono font-bold text-slate-400 hover:text-white"
              >
                Cancel and Go Back
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
