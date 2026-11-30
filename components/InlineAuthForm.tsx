"use client";

import { useState } from "react";
import type { PublicUser, UserData, UserType } from "@/lib/types";

const USER_TYPES: { value: UserType; label: string; icon: string }[] = [
  { value: "citizen",  label: "General Citizen",    icon: "👤" },
  { value: "farmer",   label: "Farmer",             icon: "🌾" },
  { value: "student",  label: "Student",            icon: "🎓" },
  { value: "business", label: "Business / Startup", icon: "💼" },
  { value: "women",    label: "Women & Child",      icon: "👧" },
];

interface Props {
  mode: "login" | "signup";
  onSuccess: (user: PublicUser, userData: UserData) => void;
}

export default function InlineAuthForm({ mode, onSuccess }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState<UserType>("citizen");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, userType };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      onSuccess(data.user, data.userData);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-orange-500 transition-colors";

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
          ⚠️ {error}
        </div>
      )}

      {mode === "signup" && (
        <>
          <div>
            <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 block mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 block mb-1.5">
              I am a…
            </label>
            <select
              value={userType}
              onChange={(e) => setUserType(e.target.value as UserType)}
              className={inputCls}
            >
              {USER_TYPES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.icon} {o.label}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      <div>
        <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 block mb-1.5">
          Email
        </label>
        <input
          type="email"
          required
          maxLength={120}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={inputCls}
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 block mb-1.5">
          Password
        </label>
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimum 6 characters"
          className={inputCls}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold text-sm transition-all shadow-sm"
      >
        {loading
          ? "Please wait…"
          : mode === "login"
          ? "Log In →"
          : "Create Account →"}
      </button>
    </form>
  );
}
