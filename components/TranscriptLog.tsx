"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface Props {
  lines: string[];
  interim?: string;
}

export default function TranscriptLog({ lines, interim }: Props) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines, interim]);

  if (!lines.length && !interim) return null;

  return (
    <div className="max-h-32 overflow-y-auto rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-3 mt-4 space-y-1">
      {lines.map((l, i) => (
        <motion.p
          key={i}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          className={
            i === lines.length - 1 && !interim
              ? "text-xs leading-relaxed text-neutral-800 dark:text-neutral-200 font-medium"
              : "text-xs leading-relaxed text-neutral-400 dark:text-neutral-600"
          }
        >
          {l}
        </motion.p>
      ))}
      {interim && (
        <p className="text-xs leading-relaxed text-accent-600 dark:text-accent-400 font-medium">
          {interim}
          <span className="inline-block w-1.5 h-3.5 ml-1 bg-accent-500 animate-pulse align-middle rounded-sm" />
        </p>
      )}
      <div ref={endRef} />
    </div>
  );
}
