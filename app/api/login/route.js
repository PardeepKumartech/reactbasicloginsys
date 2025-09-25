// app/api/login/route.js
import { NextResponse } from "next/server";
const { validateSecureWord } = require("../../../lib/authStore");

function makeMockToken(username) {
  return Buffer.from(`${username}:${Date.now()}`).toString("base64");
}

export async function POST(req) {
  try {
    const { username, hashedPassword, secureWord } = await req.json();
    if (!username || !hashedPassword || !secureWord) {
      return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
    }

    const valid = validateSecureWord(username, secureWord);
    if (!valid.ok) {
      return NextResponse.json({ ok: false, error: valid.reason || "invalid_secure" }, { status: 400 });
    }
    const token = makeMockToken(username);
    return NextResponse.json({ ok: true, token, mfaRequired: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}
