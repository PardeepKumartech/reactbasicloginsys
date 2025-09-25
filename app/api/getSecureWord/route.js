// app/api/getSecureWord/route.js
import { NextResponse } from "next/server";
const {
  generateSecureWord,
  generateMfaSecret,
  storeSecureWord,
  canRequestSecureWord,
} = require("../../../lib/authStore");

export async function POST(req) {
  try {
    const body = await req.json();
    const username = (body.username || "").trim();
    if (!username) {
      return NextResponse.json({ ok: false, error: "username_required" }, { status: 400 });
    }

    const rate = canRequestSecureWord(username);
    if (!rate.ok) {
      return NextResponse.json({ ok: false, error: "rate_limit", waitMs: rate.waitMs }, { status: 429 });
    }

    const { secureWord, issuedAt } = generateSecureWord(username);
    const secret = generateMfaSecret(username);

    storeSecureWord(username, secureWord, issuedAt, secret);

    return NextResponse.json({
      ok: true,
      username,
      secureWord,
      issuedAt,
      expiresIn: 60,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}
