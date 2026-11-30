// ─── Scheme ────────────────────────────────────────────────
export interface SchemeStep {
  label: string;
  desc: string;
}

export interface SchemeEligibility {
  minAge: number;
  maxAge: number;
  maxIncome: number;
}

export type SchemeColor =
  | "emerald" | "rose" | "amber" | "violet"
  | "sky" | "pink" | "orange" | "indigo";

export interface Scheme {
  id: string;
  name: string;
  fullName: string;
  ministry: string;
  category: string;
  icon: string;
  color: SchemeColor;
  summary: string;
  benefit: string;
  deadline: string;
  eligibility: SchemeEligibility;
  criteria: string[];
  documents: string[];
  steps: SchemeStep[];
  tags: string[];
  link: string;
  score?: number;
}

// ─── Entities ──────────────────────────────────────────────
export type EducationLevel =
  | "any" | "student" | "10th" | "12th" | "graduate" | "farmer";

export interface Entities {
  age: number | null;
  income: number | null;
  state: string | null;
  education: EducationLevel;
}

// ─── App state ─────────────────────────────────────────────
export type ApplicationRecord = Record<string, number | "done">;

// ─── Toast ─────────────────────────────────────────────────
export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

// ─── Auth & User Data ──────────────────────────────────────
export type UserType = "citizen" | "farmer" | "student" | "business" | "women";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  userType: UserType;
}

export interface UserData {
  savedIds: string[];
  lastEntities: Entities | null;
  lastTranscript: string;
  updatedAt: string;
}
