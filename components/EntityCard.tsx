"use client";

import { motion } from "framer-motion";

interface Props {
  icon: string;
  label: string;
  value: string | null;
  empty: string;
}

export default function EntityCard({ icon, label, value, empty }: Props) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="flex flex-col gap-2 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm"
    >
      <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
        <span className="text-lg leading-none">{icon}</span>
        <span className="text-[10px] font-semibold uppercase tracking-widest">
          {label}
        </span>
      </div>
      {value ? (
        <p className="text-base font-semibold text-neutral-900 dark:text-neutral-100 leading-tight">
          {value}
        </p>
      ) : (
        <p className="text-xs text-neutral-400 dark:text-neutral-600 italic">
          {empty}
        </p>
      )}
    </motion.div>
  );
}
