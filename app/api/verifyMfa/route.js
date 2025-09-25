// app/api/verifyMfa/route.js
import { NextResponse } from "next/server";
import { generateMfaCode } from "../../../lib/mfa";

let attempts = {}; // in-memory attempt tracker

export async function POST(req) {
  const { username, code, secret = "demo-secret" } = await req.json();

  if (!attempts[username]) attempts[username] = 0;
  if (attempts[username] >= 3) {
    return NextResponse.json({ success: false, error: "Account locked" }, { status: 403 });
  }

  const validCode = generateMfaCode(secret);

  if (code === validCode) {
    attempts[username] = 0; // reset on success
    return NextResponse.json({ success: true });
  } else {
    attempts[username]++;
    return NextResponse.json({ success: false, error: "Invalid code" }, { status: 401 });
  }
}
