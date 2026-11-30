import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { defaultUserData, readDb, writeDb } from "@/lib/db";
import { SCHEMES } from "@/lib/data";
import { sanitizeText } from "@/lib/helpers";
import type { Entities } from "@/lib/types";

const VALID_IDS = new Set(SCHEMES.map((s) => s.id));

export async function PUT(req: Request) {
  const userId = getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      savedIds?: unknown;
      lastEntities?: Entities | null;
      lastTranscript?: unknown;
    };

    const db = await readDb();
    const existing = db.userData[userId] || defaultUserData();

    const savedIds = Array.isArray(body.savedIds)
      ? Array.from(
          new Set(
            body.savedIds.filter(
              (id): id is string =>
                typeof id === "string" && VALID_IDS.has(id)
            )
          )
        )
      : existing.savedIds;

    const lastTranscript =
      typeof body.lastTranscript === "string"
        ? sanitizeText(body.lastTranscript)
        : existing.lastTranscript;

    const lastEntities =
      body.lastEntities !== undefined ? body.lastEntities : existing.lastEntities;

    db.userData[userId] = {
      savedIds,
      lastEntities,
      lastTranscript,
      updatedAt: new Date().toISOString(),
    };

    await writeDb(db);
    return NextResponse.json({ userData: db.userData[userId] });
  } catch {
    return NextResponse.json(
      { error: "Failed to save user data." },
      { status: 500 }
    );
  }
}
