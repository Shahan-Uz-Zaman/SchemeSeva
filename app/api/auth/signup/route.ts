import { NextResponse } from "next/server";
import crypto from "crypto";
import { defaultUserData, readDb, writeDb } from "@/lib/db";
import {
  hashPassword,
  SESSION_COOKIE,
  signSessionToken,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import type { UserType } from "@/lib/types";

const VALID_USER_TYPES = new Set<UserType>([
  "citizen",
  "farmer",
  "student",
  "business",
  "women",
]);

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`signup:${ip}`, 10, 60_000)) {
      return NextResponse.json(
        { error: "Too many signup attempts. Please wait a minute." },
        { status: 429 }
      );
    }
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      userType?: UserType;
    };

    const name = (body.name || "").trim().slice(0, 80);
    const email = (body.email || "").trim().toLowerCase().slice(0, 120);
    const password = body.password || "";
    const userType: UserType =
      body.userType && VALID_USER_TYPES.has(body.userType)
        ? body.userType
        : "citizen";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const db = await readDb();
    if (db.users.some((u) => u.email === email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const id = crypto.randomUUID();
    const { hash, salt } = hashPassword(password);
    const newUser = {
      id,
      name,
      email,
      passwordHash: hash,
      salt,
      userType,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    db.userData[id] = defaultUserData();
    await writeDb(db);

    const token = signSessionToken(id);
    const res = NextResponse.json(
      {
        user: { id, name, email, userType },
        userData: db.userData[id],
      },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to create account." },
      { status: 500 }
    );
  }
}
