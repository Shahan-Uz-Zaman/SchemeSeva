"use client";

import { motion } from "framer-motion";
import { COLOR_BADGE } from "@/lib/data";
import { safeExternalUrl } from "@/lib/helpers";
import type { Scheme } from "@/lib/types";

interface Props {
  scheme: Scheme;
  rank: number;
  onSelect: (s: Scheme, initialTab?: "overview" | "steps" | "docs") => void;
  saved: boolean;
  onToggleSave: (id: string) => void;
}

export default function SchemeCard({
  scheme,
  rank,
  onSelect,
  saved,
  onToggleSave,
}: Props) {
  const badge = COLOR_BADGE[scheme.color] ?? COLOR_BADGE.indigo;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 22,
        delay: Math.min(rank * 0.05, 0.3),
      }}
      whileHover={{ scale: 1.01, y: -2 }}
      onClick={() => onSelect(scheme, "overview")}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(scheme, "overview");
        }
      }}
      className="w-full text-left p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm hover:shadow-md hover:border-accent-300 dark:hover:border-accent-700 transition-all duration-200 group cursor-pointer flex flex-col justify-between gap-4"
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 border ${badge}`}
        >
          {scheme.icon}
        </div>

        {/* Body */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm">
              {scheme.name}
            </span>
            {saved && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                🔖 Saved
              </span>
            )}
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold uppercase tracking-wide ${badge}`}
            >
              {scheme.category}
            </span>
          </div>

          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mb-2 font-medium">
            {scheme.ministry}
          </p>
          <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed line-clamp-2">
            {scheme.summary}
          </p>

          <div className="mt-3">
            <span className="inline-block text-xs font-semibold text-accent-600 dark:text-accent-400 bg-accent-50 dark:bg-accent-950 border border-accent-200 dark:border-accent-800 px-2.5 py-1 rounded-lg">
              {scheme.benefit}
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(scheme.id);
          }}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border transition-all min-h-[36px] ${saved
              ? "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-300"
              : "border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-amber-300 hover:text-amber-600 dark:hover:text-amber-400"
            }`}
        >
          <span>{saved ? "🔖" : "📑"}</span>
          <span>{saved ? "Saved" : "Save for Later"}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(scheme, "overview");
            }}
            className="text-xs font-medium px-3 py-2 rounded-xl text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors min-h-[36px]"
          >
            Details
          </button>
          <a
            href={safeExternalUrl(scheme.link)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-xl transition-all min-h-[36px] shadow-sm bg-accent-600 hover:bg-accent-700 text-white"
          >
            Official Site ↗
          </a>
        </div>
      </div>
    </motion.div>
  );
}
