"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COLOR_BADGE, SCHEMES } from "@/lib/data";
import { safeExternalUrl } from "@/lib/helpers";
import type { Scheme } from "@/lib/types";

interface Props {
  open: boolean;
  savedIds: string[];
  onClose: () => void;
  onSelectScheme: (s: Scheme) => void;
  onToggleSave: (id: string) => void;
  onClearAll: () => void;
}

export default function SavedDrawer({
  open,
  savedIds,
  onClose,
  onSelectScheme,
  onToggleSave,
  onClearAll,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [open, onClose]);

  const savedSchemes = savedIds
    .map((id) => SCHEMES.find((s) => s.id === id))
    .filter((s): s is Scheme => Boolean(s));

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="saved-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-[2px] z-40"
            onClick={onClose}
          />

          {/* Slide-over panel */}
          <motion.aside
            key="saved-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Saved Schemes"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 36 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-neutral-950 z-50 flex flex-col shadow-2xl overflow-hidden border-l border-neutral-200 dark:border-neutral-800"
          >
            {/* Header */}
            <div className="flex-shrink-0 p-6 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-xl">
                  🔖
                </div>
                <div>
                  <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 leading-tight flex items-center gap-2">
                    Saved Schemes
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300">
                      {savedSchemes.length}
                    </span>
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Bookmarked to review or apply later
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {savedSchemes.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="text-xs font-medium px-2.5 py-1.5 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
                  >
                    Clear all
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close saved schemes"
                  className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {savedSchemes.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4">
                  <div className="w-16 h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-3xl mb-4">
                    📑
                  </div>
                  <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    No saved schemes yet
                  </p>
                  <p className="text-xs text-neutral-400 dark:text-neutral-600 max-w-xs leading-relaxed">
                    Tap &ldquo;Save for Later&rdquo; on any scheme card or inside its details to bookmark it here.
                  </p>
                </div>
              ) : (
                <AnimatePresence>
                  {savedSchemes.map((s) => {
                    const badge = COLOR_BADGE[s.color] ?? COLOR_BADGE.indigo;
                    return (
                      <motion.div
                        key={s.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm space-y-3"
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 border ${badge}`}
                          >
                            {s.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                                {s.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onToggleSave(s.id)}
                                title="Remove from saved"
                                className="text-xs text-neutral-400 hover:text-rose-500 p-1 rounded-md transition-colors"
                              >
                                ✕
                              </button>
                            </div>
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                              {s.ministry}
                            </p>
                            <span className="inline-block mt-2 text-[11px] font-semibold text-accent-600 dark:text-accent-400 bg-accent-50 dark:bg-accent-950 border border-accent-200 dark:border-accent-800 px-2 py-0.5 rounded-md">
                              {s.benefit}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectScheme(s);
                            }}
                            className="flex-1 text-xs font-semibold py-2 px-3 rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                          >
                            View Details
                          </button>
                          <a
                            href={safeExternalUrl(s.link)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 text-center text-xs font-semibold py-2 px-3 rounded-xl bg-accent-600 hover:bg-accent-700 text-white transition-colors shadow-sm"
                          >
                            Official Site ↗
                          </a>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
