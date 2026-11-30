"use client";

import type { PublicUser, UserType } from "@/lib/types";

interface Props {
  dark: boolean;
  noise: boolean;
  savedCount: number;
  user: PublicUser | null;
  onOpenSaved: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onToggleDark: () => void;
  onToggleNoise: () => void;
}

const USER_TYPE_BADGE: Record<UserType, string> = {
  citizen:  "👤 Citizen",
  farmer:   "🌾 Farmer",
  student:  "🎓 Student",
  business: "💼 Business",
  women:    "👧 Women & Child",
};

export default function Navbar({
  dark,
  noise,
  savedCount,
  user,
  onOpenSaved,
  onOpenAuth,
  onLogout,
  onToggleDark,
  onToggleNoise,
}: Props) {
  return (
    <nav className="sticky top-0 z-30 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center shadow-sm">
            <span className="text-white text-sm font-black tracking-tighter">SS</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-black text-neutral-900 dark:text-neutral-100 text-lg leading-none">
              SchemeSeva
            </span>
            <span className="hidden sm:inline text-xs text-neutral-400 dark:text-neutral-600">
              Gov. Scheme Finder
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSaved}
            title="Open saved schemes"
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border transition-all min-h-[40px] ${
              savedCount > 0
                ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-300"
                : "border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            }`}
          >
            <span>🔖</span>
            <span className="hidden sm:inline">Saved</span>
            {savedCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-amber-200/80 dark:bg-amber-800 text-amber-900 dark:text-amber-100 font-bold">
                {savedCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-1.5">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-accent-50 dark:bg-accent-950 border border-accent-200 dark:border-accent-800">
                <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  {user.name}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-accent-900 text-accent-700 dark:text-accent-300 border border-accent-200 dark:border-accent-700">
                  {USER_TYPE_BADGE[user.userType]}
                </span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="text-xs font-semibold px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-rose-600 hover:border-rose-300 dark:hover:text-rose-400 transition-colors min-h-[40px]"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-accent-600 hover:bg-accent-700 text-white transition-all shadow-sm min-h-[40px]"
            >
              Login / Sign Up
            </button>
          )}

          <button
            onClick={onToggleNoise}
            title={noise ? "Disable ambient noise" : "Enable ambient noise"}
            className={`p-2 rounded-lg text-base transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center ${
              noise
                ? "bg-amber-100 dark:bg-amber-900 text-amber-600 dark:text-amber-300"
                : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            }`}
          >
            {noise ? "🔊" : "🔇"}
          </button>

          <button
            onClick={onToggleDark}
            title="Toggle dark mode"
            className="p-2 rounded-lg text-base text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            {dark ? "☀️" : "🌙"}
          </button>
        </div>
      </div>
    </nav>
  );
}
