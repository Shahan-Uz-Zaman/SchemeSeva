"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COLOR_BADGE } from "@/lib/data";
import { safeExternalUrl } from "@/lib/helpers";
import type { Scheme } from "@/lib/types";

interface Props {
  scheme: Scheme | null;
  initialTab?: DrawerTab;
  lang?: string;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
}

type DrawerTab = "overview" | "steps" | "docs";

export default function SchemeDrawer({
  scheme,
  initialTab = "overview",
  lang = "en-IN",
  onClose,
  isSaved,
  onToggleSave,
}: Props) {
  const [tab, setTab] = useState<DrawerTab>(initialTab);
  const [speaking, setSpeaking] = useState(false);

  function formatForSpeech(text: string): string {
    return text
      .replace(/₹\s*(\d+(?:\.\d+)?)\s*L\b/gi, "$1 lakh rupees")
      .replace(/₹\s*(\d+(?:\.\d+)?)\s*K\b/gi, "$1 thousand rupees")
      .replace(/₹/g, "rupees ")
      .replace(/≤/g, "up to ")
      .replace(/·/g, ", ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function speakSchemeDetails(target: Scheme, activeTab: DrawerTab) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    window.speechSynthesis.cancel();

    const isHindi = lang === "hi-IN";
    let rawText = "";

    if (activeTab === "overview") {
      rawText = isHindi
        ? [
            `${target.name}, ${target.fullName} की जानकारी। यह योजना ${target.ministry} द्वारा चलाई जाती है।`,
            `${target.summary}`,
            `इसका मुख्य लाभ है: ${target.benefit}।`,
            `आवेदन की अंतिम तिथि: ${target.deadline}।`,
            `पात्रता: ${target.criteria.join(", ")}।`,
          ].join(" ")
        : [
            `Here is the overview for ${target.name}, ${target.fullName}, by the ${target.ministry}.`,
            `${target.summary}`,
            `The main benefit is ${target.benefit}.`,
            `Application deadline: ${target.deadline}.`,
            `To be eligible, you need: ${target.criteria.join("; ")}.`,
          ].join(" ");
    } else if (activeTab === "steps") {
      const stepsText = target.steps
        .map((s, idx) =>
          isHindi
            ? `चरण ${idx + 1}: ${s.label}। ${s.desc}।`
            : `Step ${idx + 1}: ${s.label}. ${s.desc}.`
        )
        .join(" ");
      rawText = isHindi
        ? `${target.name} के लिए आवेदन करने के चरण। ${stepsText}`
        : `How to apply for ${target.name}. ${stepsText}`;
    } else if (activeTab === "docs") {
      const docsText = target.documents
        .map((d, idx) => (isHindi ? `${idx + 1}: ${d}` : `${d}`))
        .join(", ");
      rawText = isHindi
        ? `${target.name} के लिए जरूरी दस्तावेज हैं: ${docsText}। सभी दस्तावेजों की स्व-सत्यापित कॉपी और मूल प्रति साथ रखें।`
        : `Required documents for ${target.name}: ${docsText}. Keep self-attested photocopies and originals ready.`;
    }

    const utterance = new SpeechSynthesisUtterance(formatForSpeech(rawText));
    utterance.lang = isHindi ? "hi-IN" : "en-IN";
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  useEffect(() => {
    if (!scheme) return;
    setTab(initialTab);
  }, [scheme?.id, initialTab]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!scheme) return;
    speakSchemeDetails(scheme, tab);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setSpeaking(false);
    };
  }, [scheme?.id, tab, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggleSpeakDetails() {
    if (!scheme || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    speakSchemeDetails(scheme, tab);
  }

  // ESC to close
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [onClose]);

  if (!scheme) return null;

  const badge = COLOR_BADGE[scheme.color] ?? COLOR_BADGE.indigo;
  const TABS: { id: DrawerTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "steps", label: "How to Apply" },
    { id: "docs", label: "Documents" },
  ];

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-[2px] z-40"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <motion.aside
        key="drawer"
        role="dialog"
        aria-modal="true"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 36 }}
        className="fixed right-0 top-0 h-full w-full max-w-lg bg-white dark:bg-neutral-950 z-50 flex flex-col shadow-2xl overflow-hidden border-l border-neutral-200 dark:border-neutral-800"
      >
        {/* ── Header ── */}
        <div className="flex-shrink-0 p-6 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={onClose}
              aria-label="Close"
              className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSpeakDetails}
                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
                  speaking
                    ? "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950 dark:border-rose-800 dark:text-rose-300"
                    : "border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-accent-400 hover:text-accent-600 dark:hover:text-accent-400"
                }`}
              >
                {speaking ? "⏹ Stop" : "🔊 Listen"}
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(scheme.id)}
                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${isSaved
                    ? "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-300"
                    : "border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-400"
                  }`}
              >
                {isSaved ? "🔖 Saved" : "📑 Save for Later"}
              </button>
              <a
                href={safeExternalUrl(scheme.link)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs px-3 py-1.5 rounded-lg bg-accent-600 hover:bg-accent-700 text-white transition-all font-semibold shadow-sm"
              >
                Official Site ↗
              </a>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 border ${badge}`}>
              {scheme.icon}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 leading-tight">
                {scheme.name}
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 leading-snug">
                {scheme.fullName}
              </p>
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex-shrink-0 flex border-b border-neutral-200 dark:border-neutral-800 px-6">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`py-3 px-4 text-sm font-medium border-b-2 -mb-px transition-all ${tab === t.id
                  ? "border-accent-500 text-accent-600 dark:text-accent-400"
                  : "border-transparent text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-200"
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Body ── */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {/* Overview */}
            {tab === "overview" && (
              <motion.div
                key="ov"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="p-6 space-y-6"
              >
                <div className="p-4 rounded-xl bg-accent-50 dark:bg-accent-950 border border-accent-200 dark:border-accent-800">
                  <p className="text-sm text-accent-700 dark:text-accent-300 leading-relaxed">
                    {scheme.summary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400 mb-1.5">Benefit</p>
                    <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">{scheme.benefit}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400 mb-1.5">Deadline</p>
                    <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-snug">{scheme.deadline}</p>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400 mb-3">Eligibility</p>
                  <ul className="space-y-2">
                    {scheme.criteria.map((c, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
                        <span className="text-emerald-500 mt-0.5 flex-shrink-0 font-bold text-xs">✓</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400 mb-3">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {scheme.tags.map((tag) => (
                      <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <a
                  href={safeExternalUrl(scheme.link)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center w-full py-3 px-6 bg-accent-600 hover:bg-accent-700 text-white font-semibold rounded-xl transition-all shadow-sm text-sm"
                >
                  Apply on Official Portal ↗
                </a>
              </motion.div>
            )}

            {/* How to Apply (Steps Guide) */}
            {tab === "steps" && (
              <motion.div
                key="st"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="p-6 space-y-5"
              >
                <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  Follow these steps on the official government portal to complete your application:
                </p>

                <div className="space-y-3">
                  {scheme.steps.map((s, i) => (
                    <div
                      key={i}
                      className="flex gap-4 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
                    >
                      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5 bg-accent-100 dark:bg-accent-950 text-accent-700 dark:text-accent-300 border border-accent-200 dark:border-accent-800">
                        {i + 1}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold leading-snug text-neutral-900 dark:text-neutral-100">
                          {s.label}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                          {s.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <a
                  href={safeExternalUrl(scheme.link)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center w-full py-3.5 bg-accent-600 hover:bg-accent-700 text-white font-semibold rounded-xl transition-all shadow-sm text-sm"
                >
                  Go to Official Portal ↗
                </a>
              </motion.div>
            )}

            {/* Documents */}
            {tab === "docs" && (
              <motion.div
                key="dc"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="p-6 space-y-4"
              >
                <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  Keep these documents ready before visiting the official portal.
                  All documents should be self-attested.
                </p>

                {scheme.documents.map((doc, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-accent-200 dark:hover:border-accent-800 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-lg bg-accent-100 dark:bg-accent-950 border border-accent-200 dark:border-accent-800 flex items-center justify-center text-base flex-shrink-0">
                      📄
                    </div>
                    <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200 flex-1">
                      {doc}
                    </span>
                    <div className="w-5 h-5 rounded-full border-2 border-neutral-200 dark:border-neutral-700 flex-shrink-0" />
                  </div>
                ))}

                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800">
                  <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
                    💡 <strong>Tip:</strong> Carry originals + 2 photocopies when visiting offices. Documents may need to be uploaded as PDF/JPG (&lt; 2MB) on portals.
                  </p>
                </div>

                <a
                  href={safeExternalUrl(scheme.link)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center w-full py-3 px-6 bg-accent-600 hover:bg-accent-700 text-white font-semibold rounded-xl transition-all text-sm"
                >
                  Open Official Portal ↗
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
