"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Toast } from "@/lib/types";

interface Props { toasts: Toast[] }

export default function ToastContainer({ toasts }: Props) {
  return (
    <div className="fixed top-4 right-4 z-[1000] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 64, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 64, scale: 0.85 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className={[
              "pointer-events-auto flex items-center gap-3 pl-4 pr-5 py-3 rounded-xl shadow-lg border text-sm font-medium max-w-xs",
              t.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950 dark:border-emerald-700 dark:text-emerald-200"
                : t.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950 dark:border-rose-700 dark:text-rose-200"
                : "bg-white border-neutral-200 text-neutral-800 dark:bg-neutral-900 dark:border-neutral-700 dark:text-neutral-200",
            ].join(" ")}
          >
            <span>
              {t.type === "success" ? "✅" : t.type === "error" ? "❌" : "ℹ️"}
            </span>
            <span>{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
