"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";

import Navbar from "@/components/Navbar";
import ToastContainer from "@/components/ToastContainer";
import Waveform from "@/components/Waveform";
import TranscriptLog from "@/components/TranscriptLog";
import EntityCard from "@/components/EntityCard";
import SchemeCard from "@/components/SchemeCard";
import SchemeDrawer from "@/components/SchemeDrawer";
import SavedDrawer from "@/components/SavedDrawer";
import AuthModal from "@/components/AuthModal";
import InlineAuthForm from "@/components/InlineAuthForm";

import { SAMPLE_QUERIES, SCHEMES, EDU_LABEL } from "@/lib/data";
import {
  extractEntities,
  formatIncome,
  isHindiText,
  matchSchemes,
  MAX_INPUT_LENGTH,
  parseSavedIds,
  sanitizeText,
} from "@/lib/helpers";
import type {
  Entities,
  PublicUser,
  Scheme,
  Toast,
  ToastType,
  UserData,
} from "@/lib/types";

type InputMode = "voice" | "text";

/* ════════════════════════════════════════════════════════════
   PAGE COMPONENT
════════════════════════════════════════════════════════════ */
export default function Home() {
  /* ── Preferences ───────────────────────────────────────── */
  const [dark, setDark] = useState(false);
  const [noise, setNoise] = useState(false);

  // Read dark-mode preference once on mount (avoids SSR mismatch)
  useEffect(() => {
    const saved = localStorage.getItem("ss-dark");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(saved !== null ? saved === "true" : prefersDark);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("ss-dark", String(dark));
  }, [dark]);

  /* ── Input state ───────────────────────────────────────── */
  const [inputMode, setInputMode] = useState<InputMode>("voice");
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [txLines, setTxLines] = useState<string[]>([]);
  const [interimText, setInterimText] = useState("");
  const [speechLang, setSpeechLang] = useState("en-IN");
  const [outputLang, setOutputLang] = useState("en-IN");
  const [voiceOutput, setVoiceOutput] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [manualText, setManualText] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef("");
  const interimTranscriptRef = useRef("");

  /* ── Results ───────────────────────────────────────────── */
  const [entities, setEntities] = useState<Entities>({
    age: null, income: null, state: null, education: "any",
  });
  const [hasResult, setHasResult] = useState(false);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [filterCat, setFilterCat] = useState("All");
  const [searchQ, setSearchQ] = useState("");
  const [selected, setSelected] = useState<Scheme | null>(null);
  const [drawerTab, setDrawerTab] = useState<"overview" | "steps" | "docs">("overview");
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false); // true once /api/auth/me resolves
  const [authPage, setAuthPage] = useState<"login" | "signup">("login");

  /* ── Saved schemes (persisted in DB if logged in, else localStorage) ── */
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (active && data.user) {
            setUser(data.user);
            setSavedIds(Array.isArray(data.userData?.savedIds) ? data.userData.savedIds : []);
            setAuthChecked(true);
            return;
          }
        }
      } catch { }
      if (active) {
        try {
          setSavedIds(parseSavedIds(localStorage.getItem("ss-saved")));
        } catch { }
        setAuthChecked(true); // not logged in — show login page
      }
    }
    loadSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      fetch("/api/user-data", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          savedIds,
          lastEntities: hasResult ? entities : null,
          lastTranscript: transcript,
        }),
      }).catch(() => { });
    } else {
      localStorage.setItem("ss-saved", JSON.stringify(savedIds));
    }
  }, [savedIds, user]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleAuthSuccess(loggedUser: PublicUser, userData: UserData) {
    setUser(loggedUser);
    setSavedIds(Array.isArray(userData?.savedIds) ? userData.savedIds : []);
    addToast(`Welcome, ${loggedUser.name}! 🎉`, "success");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => { });
    setUser(null);
    try {
      setSavedIds(parseSavedIds(localStorage.getItem("ss-saved")));
    } catch {
      setSavedIds([]);
    }
    addToast("Logged out successfully", "info");
  }

  /* ── Toasts ────────────────────────────────────────────── */
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: ToastType = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  /* ── Text-to-Speech (Voice Output) ─────────────────────── */
  function stopSpeaking() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  function speakResults(matched: Scheme[], lang: string) {
    if (
      !voiceOutput ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }

    window.speechSynthesis.cancel();

    let message = "";
    if (matched.length === 0) {
      message =
        lang === "hi-IN"
          ? "कोई मेल खाने वाली योजना नहीं मिली। कृपया अपनी उम्र, सालाना आय, या राज्य फिर से बताएं।"
          : "No matching schemes were found. Please try mentioning your age, annual income, or state.";
    } else if (lang === "hi-IN") {
      const details = matched
        .map(
          (s, idx) =>
            `योजना नंबर ${idx + 1}: ${s.name}, ${s.fullName}। इसका लाभ है: ${s.benefit}। ${s.summary}`
        )
        .join(" ");
      message = `आपके प्रोफाइल के अनुसार ${matched.length} सरकारी योजनाएं मिली हैं। ${details} किसी भी योजना पर क्लिक करके आप उसके दस्तावेज और आवेदन की पूरी जानकारी देख सकते हैं।`;
    } else {
      const details = matched
        .map(
          (s, idx) =>
            `Scheme ${idx + 1}: ${s.name}, ${s.fullName}. Benefit: ${s.benefit}. ${s.summary}`
        )
        .join(" ");
      message = `Based on your profile, I found ${matched.length} matching government scheme${matched.length !== 1 ? "s" : ""}. ${details} Tap any scheme card to view required documents and official portal details.`;
    }

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = lang;
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  /* ── Core: process any input text ─────────────────────── */
    function processInput(rawText: string) {
      const clean = sanitizeText(rawText);
      if (!clean) return;
      const effectiveLang =
        speechLang === "hi-IN" || isHindiText(clean) ? "hi-IN" : speechLang;
      setOutputLang(effectiveLang);
      const e = extractEntities(clean);
      setEntities(e);
      const matched = matchSchemes(e, clean);
      setSchemes(matched);
      setHasResult(true);
      setFilterCat("All");
      setSearchQ("");
      addToast(
        effectiveLang === "hi-IN"
          ? `आपके लिए ${matched.length} योजनाएं मिली हैं!`
          : `Found ${matched.length} matching scheme${matched.length !== 1 ? "s" : ""} for you!`,
        "success"
      );
      speakResults(matched, effectiveLang);
    }

    /* ── Cleanup speech recognition & synthesis on unmount ─── */
    useEffect(() => {
      return () => {
        timers.current.forEach(clearTimeout);
        if (recognitionRef.current) {
          try { recognitionRef.current.stop(); } catch { }
        }
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      };
    }, []);

    /* ── Real-time Voice Recognition (Web Speech API) ──────── */
    function startRealVoice() {
      if (recording) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const win = window as any;
      const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

      if (!SpeechRec) {
        addToast("Live mic speech-to-text isn't supported in this browser. Running demo simulation.", "info");
        simulateVoice();
        return;
      }

      try {
        const recognition = new SpeechRec();
        recognition.lang = speechLang;
        recognition.continuous = true;
        recognition.interimResults = true;

        finalTranscriptRef.current = "";
        interimTranscriptRef.current = "";
        setTxLines([]);
        setInterimText("");
        setTranscript("");
        setRecording(true);
        recognitionRef.current = recognition;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
          let interim = "";
          let newlyFinal = "";

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            const text = res[0].transcript;
            if (res.isFinal) {
              newlyFinal += text + " ";
            } else {
              interim += text;
            }
          }

          interimTranscriptRef.current = interim.trim();
          setInterimText(interimTranscriptRef.current);

          if (newlyFinal.trim()) {
            finalTranscriptRef.current = (finalTranscriptRef.current + " " + newlyFinal).trim();
            setTxLines((prev) => [...prev, newlyFinal.trim()]);
            setTranscript(finalTranscriptRef.current);
            const e = extractEntities(finalTranscriptRef.current);
            setEntities(e);
            setSchemes(matchSchemes(e, finalTranscriptRef.current));
            setHasResult(true);
          } else if (interimTranscriptRef.current) {
            const liveFull = (finalTranscriptRef.current + " " + interimTranscriptRef.current).trim();
            const e = extractEntities(liveFull);
            if (e.age !== null || e.income !== null || e.state !== null || e.education !== "any") {
              setEntities(e);
              setSchemes(matchSchemes(e, liveFull));
              setHasResult(true);
            }
          }
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onerror = (event: any) => {
          if (event.error === "not-allowed" || event.error === "service-not-allowed") {
            addToast("Microphone permission denied. Please allow mic access or use sample queries.", "error");
          } else if (event.error !== "aborted" && event.error !== "no-speech") {
            addToast(`Voice error: ${event.error}`, "error");
          }
          setRecording(false);
          setInterimText("");
        };

        recognition.onend = () => {
          setRecording(false);
          setInterimText("");
          const full = (finalTranscriptRef.current + " " + interimTranscriptRef.current).trim();
          interimTranscriptRef.current = "";
          if (full) {
            if (!finalTranscriptRef.current.trim()) {
              setTxLines([full]);
            }
            setTranscript(full);
            processInput(full);
          }
        };

        recognition.start();
      } catch {
        setRecording(false);
        addToast("Could not start microphone. Running demo simulation.", "error");
        simulateVoice();
      }
    }

    /* ── Voice simulation (for sample queries) ─────────────── */
    function simulateText(sample: string) {
      if (recording) return;

      setRecording(true);
      setTxLines([]);
      setInterimText("");
      setTranscript("");
      timers.current.forEach(clearTimeout);
      timers.current = [];

      const words = sample.split(" ");
      const CHUNK = 5;
      const chunks: string[] = [];
      for (let i = 0; i < words.length; i += CHUNK) {
        chunks.push(words.slice(i, i + CHUNK).join(" "));
      }

      chunks.forEach((chunk, i) => {
        const t = setTimeout(() => {
          setTxLines((prev) => {
            if (!prev.length) return [chunk];
            const next = [...prev];
            const last = next[next.length - 1];
            if (last.split(" ").length < 10) {
              next[next.length - 1] = last + " " + chunk;
              return next;
            }
            return [...next, chunk];
          });
        }, i * 420);
        timers.current.push(t);
      });

      const done = setTimeout(() => {
        setRecording(false);
        setTranscript(sample);
        processInput(sample);
      }, chunks.length * 420 + 350);
      timers.current.push(done);
    }

    function simulateVoice(idx?: number) {
      const sample =
        SAMPLE_QUERIES[idx ?? Math.floor(Math.random() * SAMPLE_QUERIES.length)];
      simulateText(sample);
    }

    function stopRecording() {
      timers.current.forEach(clearTimeout);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch { }
        recognitionRef.current = null;
      }
      setRecording(false);
      setInterimText("");
    }

    /* ── Text form submit ──────────────────────────────────── */
    function handleManualSubmit(e: React.FormEvent) {
      e.preventDefault();
      const clean = sanitizeText(manualText);
      if (!clean) return;
      setTranscript(clean);
      setTxLines([clean]);
      processInput(clean);
    }

    /* ── Reset ─────────────────────────────────────────────── */
    function handleReset() {
      stopRecording();
      setTranscript("");
      setTxLines([]);
      setInterimText("");
      finalTranscriptRef.current = "";
      setManualText("");
      setEntities({ age: null, income: null, state: null, education: "any" });
      setSchemes([]);
      setHasResult(false);
      setSelected(null);
    }

    /* ── Drawer & Save handlers ────────────────────────────── */
    function openSchemeDrawer(
      scheme: Scheme,
      tab: "overview" | "steps" | "docs" = "overview"
    ) {
      setDrawerTab(tab);
      setSelected(scheme);
    }

    function handleToggleSave(id: string) {
      setSavedIds((prev) => {
        const exists = prev.includes(id);
        if (exists) {
          addToast("Removed from saved schemes", "info");
          return prev.filter((x) => x !== id);
        } else {
          addToast("🔖 Saved for applying later!", "success");
          return [...prev, id];
        }
      });
    }

    function handleClearSaved() {
      setSavedIds([]);
      addToast("Cleared all saved schemes", "info");
    }

    /* ── Derived / memoised ────────────────────────────────── */
    const categories = useMemo(
      () => ["All", ...Array.from(new Set(schemes.map((s) => s.category)))],
      [schemes]
    );

    const displayed = useMemo(() => {
      let list =
        filterCat === "All"
          ? schemes
          : schemes.filter((s) => s.category === filterCat);
      if (searchQ.trim()) {
        const q = searchQ.toLowerCase();
        list = list.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.summary.toLowerCase().includes(q) ||
            s.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return list;
    }, [schemes, filterCat, searchQ]);

    const isSplit = recording || hasResult;

    /* ── Render ─────────────────────────────────────────────── */

    /* ═══════════════════════════════════════════════════════
       RENDER
    ═══════════════════════════════════════════════════════ */

    // ── Show spinner while checking session ──────────────
    if (!authChecked) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-green-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border-4 border-orange-300 border-t-orange-600 animate-spin" />
            <p className="text-sm text-neutral-500 dark:text-neutral-400 font-medium">Loading SchemeSeva…</p>
          </div>
        </div>
      );
    }

    // ── Show login/signup page if not authenticated ──────
    if (!user) {
      return (
        <div className={dark ? "dark" : ""}>
          <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-white to-green-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 p-4">
            {/* Brand header */}
            <div className="mb-8 text-center">
              <div className="flex items-center justify-center gap-2 mb-3">
                <span className="text-4xl">🇮🇳</span>
                <h1 className="text-4xl font-black text-neutral-900 dark:text-neutral-100 tracking-tight">
                  Scheme<span className="text-orange-500">Seva</span>
                </h1>
              </div>
              <p className="text-neutral-500 dark:text-neutral-400 text-sm max-w-xs">
                Voice-first Indian Government Scheme Finder — speak Hindi or English to find schemes for you
              </p>
            </div>

            {/* Auth card */}
            <div className="w-full max-w-sm bg-white dark:bg-neutral-900 rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
              {/* Tabs */}
              <div className="flex border-b border-neutral-200 dark:border-neutral-800">
                {(["login", "signup"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setAuthPage(m); }}
                    className={`flex-1 py-3.5 text-sm font-semibold border-b-2 transition-all ${
                      authPage === m
                        ? "border-orange-500 text-orange-600 dark:text-orange-400 bg-orange-50/60 dark:bg-orange-950/40"
                        : "border-transparent text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-200"
                    }`}
                  >
                    {m === "login" ? "🔑 Log In" : "✨ Sign Up"}
                  </button>
                ))}
              </div>

              {/* Inline auth form */}
              <InlineAuthForm
                mode={authPage}
                onSuccess={(u, ud) => {
                  handleAuthSuccess(u, ud);
                }}
              />
            </div>

            {/* Footer */}
            <p className="mt-6 text-xs text-neutral-400 dark:text-neutral-600 text-center">
              Your data is stored securely · Sessions expire in 7 days
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 font-sans">
        {/* Noise overlay */}
        {noise && <div className="noise-overlay" />}

        {/* Toasts */}
        <ToastContainer toasts={toasts} />

        {/* Navbar */}
        <Navbar
          dark={dark}
          noise={noise}
          savedCount={savedIds.length}
          user={user}
          onOpenSaved={() => setSavedDrawerOpen(true)}
          onOpenAuth={() => setAuthModalOpen(true)}
          onLogout={handleLogout}
          onToggleDark={() => setDark((d) => !d)}
          onToggleNoise={() => setNoise((n) => !n)}
        />

        <main
          className={`mx-auto px-4 sm:px-6 transition-all duration-300 ${isSplit
              ? "max-w-7xl py-8 sm:py-10 space-y-10"
              : "max-w-2xl min-h-[calc(100vh-8rem)] flex flex-col justify-center py-8 space-y-6"
            }`}
        >

          {/* ── MINIMAL HEADER (pre-search) ───────────────── */}
          {!isSplit && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-2"
            >
              <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                Find <span className="text-accent-600 dark:text-accent-400">government schemes</span> by voice
              </h1>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Speak your age, income, and state — matching schemes appear instantly.
              </p>
            </motion.div>
          )}

          {/* ── WORKSPACE GRID (Centered before voice, Split 8+4 during/after voice) ── */}
          <div
            className={
              isSplit
                ? "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                : "w-full"
            }
          >
            {/* ── INPUT SECTION (Right sidebar when split, centered initially) ── */}
            <motion.div
              layout
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              className={`bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm overflow-hidden ${isSplit ? "lg:col-span-4 lg:order-2 lg:sticky lg:top-24" : ""
                }`}
            >
              {/* Mode tabs */}
              <div className="flex border-b border-neutral-200 dark:border-neutral-800">
                {(["voice", "text"] as InputMode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setInputMode(m)}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-all border-b-2 ${inputMode === m
                        ? "text-accent-600 dark:text-accent-400 bg-accent-50 dark:bg-accent-950 border-accent-500"
                        : "text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-200 border-transparent"
                      }`}
                  >
                    <span>{m === "voice" ? "🎙️" : "⌨️"}</span>
                    <span>{m === "voice" ? "Voice Input" : "Text Input"}</span>
                  </button>
                ))}
              </div>

              <div className="p-6">
                <AnimatePresence mode="wait">

                  {/* ── VOICE MODE ── */}
                  {inputMode === "voice" && (
                    <motion.div
                      key="voice"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-6"
                    >
                      <div className="flex flex-col items-center gap-5 py-4">
                        <motion.button
                          onClick={recording ? stopRecording : startRealVoice}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.93 }}
                          className={`relative ${isSplit ? "w-16 h-16" : "w-24 h-24"} rounded-full flex items-center justify-center transition-all shadow-xl ${recording
                              ? "bg-rose-500 hover:bg-rose-600"
                              : "bg-accent-600 hover:bg-accent-700"
                            }`}
                        >
                          {recording && (
                            <>
                              <span className="absolute inset-0 rounded-full bg-rose-400 animate-ping opacity-20" />
                              <span className="absolute -inset-2 rounded-full border-2 border-rose-400 opacity-40 animate-pulse" />
                            </>
                          )}
                          <span className={`${isSplit ? "text-2xl" : "text-4xl"} relative z-10`}>
                            {recording ? "⏹" : "🎙️"}
                          </span>
                        </motion.button>

                        <div className="text-center space-y-1.5">
                          <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                            {recording
                              ? "Listening live… tap to stop & match"
                              : "Tap mic to speak in real time"}
                          </p>
                          {recording && <Waveform active={recording} />}
                          {!recording && (
                            <div className="flex items-center justify-center gap-2 pt-1">
                              <label htmlFor="speech-lang" className="text-xs text-neutral-400 dark:text-neutral-600">
                                Language:
                              </label>
                              <select
                                id="speech-lang"
                                value={speechLang}
                                onChange={(e) => setSpeechLang(e.target.value)}
                                className="text-xs px-2 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 focus:outline-none focus:border-accent-400"
                              >
                                <option value="en-IN">English (India)</option>
                                <option value="hi-IN">हिन्दी (Hindi)</option>
                                <option value="en-US">English (US)</option>
                              </select>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Sample queries */}
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-600 mb-2.5">
                          Quick Samples
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {[
                            { label: "🌾 32yo Farmer (₹1.5L)", text: SAMPLE_QUERIES[0] },
                            { label: "💼 24yo Startup / Business", text: SAMPLE_QUERIES[1] },
                            { label: "👧 7yo Girl Savings", text: SAMPLE_QUERIES[2] },
                            { label: "🇮🇳 हिन्दी किसान (32 साल)", text: "मेरी उम्र 32 साल है, मैं महाराष्ट्र का किसान हूँ और मेरी सालाना आय 1.5 लाख रुपये है" },
                          ].map((item, idx) => (
                            <button
                              key={idx}
                              type="button"
                              disabled={recording}
                              onClick={() => simulateText(item.text)}
                              className="text-xs px-3 py-1.5 rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-600 dark:text-neutral-400 hover:border-accent-300 dark:hover:border-accent-700 hover:text-accent-700 dark:hover:text-accent-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <TranscriptLog lines={txLines} interim={interimText} />

                      {hasResult && (
                        <div className="flex justify-end pt-1">
                          <button
                            onClick={handleReset}
                            className="text-xs text-neutral-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors font-medium"
                          >
                            ✕ Reset &amp; start over
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* ── TEXT MODE ── */}
                  {inputMode === "text" && (
                    <motion.div
                      key="text"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <form onSubmit={handleManualSubmit} className="space-y-4">
                        <div>
                          <label className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-600 block mb-2">
                            Describe your profile in plain language
                          </label>
                          <textarea
                            value={manualText}
                            onChange={(e) => setManualText(e.target.value)}
                            maxLength={MAX_INPUT_LENGTH}
                            placeholder="e.g. I am a 28 year old woman from Kerala. I completed graduation and my annual income is 2 lakh rupees. I want to start a small business."
                            rows={4}
                            className="w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-sm text-neutral-800 dark:text-neutral-200 placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-accent-400 dark:focus:border-accent-500 focus:ring-2 focus:ring-accent-100 dark:focus:ring-accent-900 resize-none transition-all leading-relaxed"
                          />
                        </div>
                        <div className="flex gap-3">
                          <button
                            type="submit"
                            className="flex-1 py-3 px-6 bg-accent-600 hover:bg-accent-700 text-white font-semibold rounded-xl transition-all shadow-sm text-sm"
                          >
                            Find My Schemes →
                          </button>
                          {hasResult && (
                            <button
                              type="button"
                              onClick={handleReset}
                              className="py-3 px-4 rounded-xl border border-neutral-200 dark:border-neutral-700 text-sm font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* ── MAIN RESULTS COLUMN (Left side when split) ── */}
            {isSplit && (
              <div className="lg:col-span-8 lg:order-1 space-y-8 min-w-0">
                {recording && !hasResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-8 rounded-2xl border border-dashed border-accent-300 dark:border-accent-800 bg-white/60 dark:bg-neutral-900/60 text-center space-y-3"
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-300 text-xs font-semibold">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      Listening live…
                    </div>
                    <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                      Speak your profile details
                    </h2>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
                      Mention your age, annual income, state, or occupation (e.g., &ldquo;I am a 32 year old farmer from Maharashtra with 1.5 lakh income&rdquo;). Matching schemes will appear here automatically.
                    </p>
                  </motion.div>
                )}

                {/* ── ENTITIES ──────────────────────────────────── */}
                <AnimatePresence>
                  {hasResult && (
                    <motion.section
                      key="entities"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                            Extracted Profile
                          </h2>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            NLP-detected from your {inputMode === "voice" ? "voice" : "text"} input
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Analyzed
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <EntityCard
                          icon="🎂"
                          label="Age"
                          value={entities.age ? `${entities.age} years` : null}
                          empty="Not mentioned"
                        />
                        <EntityCard
                          icon="💰"
                          label="Income"
                          value={entities.income ? formatIncome(entities.income) : null}
                          empty="Not mentioned"
                        />
                        <EntityCard
                          icon="📍"
                          label="State"
                          value={entities.state}
                          empty="Not mentioned"
                        />
                        <EntityCard
                          icon="🎓"
                          label="Education"
                          value={EDU_LABEL[entities.education] ?? null}
                          empty="Not specified"
                        />
                      </div>

                      {transcript && (
                        <div className="mt-3 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                          <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400 mb-1.5">
                            Your Input
                          </p>
                          <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed italic">
                            &ldquo;{transcript}&rdquo;
                          </p>
                        </div>
                      )}
                    </motion.section>
                  )}
                </AnimatePresence>

                {/* ── RESULTS ───────────────────────────────────── */}
                <AnimatePresence>
                  {hasResult && (
                    <motion.section
                      key="results"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="space-y-5"
                    >
                      {/* Header + search */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                        <div>
                          <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                            Matching Schemes
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-accent-100 dark:bg-accent-950 text-accent-700 dark:text-accent-300 border border-accent-200 dark:border-accent-800">
                              {displayed.length}
                            </span>
                          </h2>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                            Sorted by eligibility match · Click any card for details &amp; apply
                          </p>
                        </div>

                        <div className="relative flex-shrink-0">
                          <input
                            value={searchQ}
                            onChange={(e) => setSearchQ(e.target.value)}
                            maxLength={100}
                            placeholder="Search schemes…"
                            className="w-full sm:w-52 pl-9 pr-3 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-800 dark:text-neutral-200 placeholder-neutral-400 focus:outline-none focus:border-accent-400 focus:ring-2 focus:ring-accent-100 dark:focus:ring-accent-900 transition-all"
                          />
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                          </span>
                        </div>
                      </div>

                      {/* Category pills */}
                      {categories.length > 2 && (
                        <div className="flex gap-2 flex-wrap">
                          {categories.map((cat) => (
                            <button
                              key={cat}
                              onClick={() => setFilterCat(cat)}
                              className={`text-xs px-3.5 py-1.5 rounded-full font-semibold transition-all border min-h-[32px] ${filterCat === cat
                                  ? "bg-accent-600 text-white border-accent-600 shadow-sm"
                                  : "border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-accent-300 dark:hover:border-accent-700 bg-white dark:bg-neutral-900"
                                }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Grid or empty */}
                      {displayed.length === 0 ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-center py-16 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl"
                        >
                          <p className="text-4xl mb-3">🔍</p>
                          <p className="text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                            No schemes match
                          </p>
                          <p className="text-sm text-neutral-400 dark:text-neutral-600">
                            Try a different search or category filter
                          </p>
                          <button
                            onClick={() => { setSearchQ(""); setFilterCat("All"); }}
                            className="mt-4 text-sm text-accent-600 dark:text-accent-400 hover:underline font-medium"
                          >
                            Clear filters
                          </button>
                        </motion.div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {displayed.map((s, i) => (
                            <SchemeCard
                              key={s.id}
                              scheme={s}
                              rank={i}
                              onSelect={openSchemeDrawer}
                              saved={savedIds.includes(s.id)}
                              onToggleSave={handleToggleSave}
                            />
                          ))}
                        </div>
                      )}
                    </motion.section>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* ── FOOTER ────────────────────────────────────── */}
          <footer className="text-center py-8 border-t border-neutral-200 dark:border-neutral-800">
            <p className="text-xs text-neutral-400 dark:text-neutral-600">
              SchemeSeva is a demo application. Data is sourced from public government
              scheme portals for educational purposes only.
            </p>
            <p className="text-xs text-neutral-300 dark:text-neutral-800 mt-1">
              © 2026 SchemeSeva · Made for Digital India 🇮🇳
            </p>
          </footer>
        </main>

        {/* ── FLOATING STOP SPEAK BUTTON ────────────────── */}
      <AnimatePresence>
        {speaking && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            onClick={stopSpeaking}
            className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-xl transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            ⏹ Stop Speaking
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── SCHEME DRAWER ─────────────────────────────── */}
        <SchemeDrawer
          scheme={selected}
          initialTab={drawerTab}
          lang={outputLang}
          onClose={() => setSelected(null)}
          isSaved={selected ? savedIds.includes(selected.id) : false}
          onToggleSave={handleToggleSave}
        />

        {/* ── SAVED SCHEMES SLIDE ───────────────────────── */}
        <SavedDrawer
          open={savedDrawerOpen}
          savedIds={savedIds}
          onClose={() => setSavedDrawerOpen(false)}
          onSelectScheme={(s) => openSchemeDrawer(s, "overview")}
          onToggleSave={handleToggleSave}
          onClearAll={handleClearSaved}
        />

        {/* ── AUTH MODAL (LOGIN / SIGNUP) ───────────────── */}
        <AuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </div>
    );
  }

