import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { defaultUserData, readDb } from "@/lib/db";

export async function GET() {
  const userId = getSessionUserId();
  if (!userId) {
    return NextResponse.json({ user: null, userData: null });
  }

  const db = await readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return NextResponse.json({ user: null, userData: null });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      userType: user.userType,
    },
    userData: db.userData[user.id] || defaultUserData(),
  });
}
