import { promises as fs } from "fs";
import path from "path";
import type { UserData, UserType } from "./types";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  userType: UserType;
  createdAt: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  userData: Record<string, UserData>;
}

const DB_KEY = "schemeseva:db:v1";
const KV_URL =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const KV_TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";

// On Vercel, process.cwd() is read-only; use /tmp when KV is not configured
const DB_DIR = process.env.VERCEL
  ? "/tmp"
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "schemeseva-db.json");

function normalizeDb(parsed: Partial<DatabaseSchema>): DatabaseSchema {
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    userData:
      parsed.userData && typeof parsed.userData === "object"
        ? parsed.userData
        : {},
  };
}

export async function readDb(): Promise<DatabaseSchema> {
  // 1. Prefer Upstash Redis / Vercel KV if configured
  if (KV_URL && KV_TOKEN) {
    try {
      const res = await fetch(`${KV_URL}/get/${DB_KEY}`, {
        headers: { Authorization: `Bearer ${KV_TOKEN}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string | null };
        if (json.result) {
          return normalizeDb(JSON.parse(json.result) as Partial<DatabaseSchema>);
        }
      }
    } catch {
      // fall through to empty
    }
    return { users: [], userData: {} };
  }

  // 2. Fallback to local file (data/schemeseva-db.json locally, /tmp on Vercel)
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return normalizeDb(JSON.parse(raw) as Partial<DatabaseSchema>);
  } catch {
    return { users: [], userData: {} };
  }
}

export async function writeDb(db: DatabaseSchema): Promise<void> {
  if (KV_URL && KV_TOKEN) {
    await fetch(`${KV_URL}/set/${DB_KEY}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${KV_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(JSON.stringify(db)),
    });
    return;
  }

  await fs.mkdir(DB_DIR, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export function defaultUserData(): UserData {
  return {
    savedIds: [],
    lastEntities: null,
    lastTranscript: "",
    updatedAt: new Date().toISOString(),
  };
}
