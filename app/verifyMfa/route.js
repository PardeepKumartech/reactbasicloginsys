// app/api/verifyMfa/route.js
import { NextResponse } from "next/server";
const {
  lastMfaCode,
  mfaAttempts,
  incrementMfaAttempts,
} = require("../../../lib/authStore");

export async function POST(req) {
  try {
    const { username, code } = await req.json();
    if (!username || !code) {
      return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
    }

    const attemptsEntry = mfaAttempts.get(username) || { attempts: 0, lockedUntil: null };
    if (attemptsEntry.lockedUntil && Date.now() < attemptsEntry.lockedUntil) {
      return NextResponse.json({ ok: false, error: "locked" }, { status: 403 });
    }

    const last = lastMfaCode.get(username);
    if (!last) {
      return NextResponse.json({ ok: false, error: "no_mfa" }, { status: 400 });
    }

    if (String(code) === String(last)) {
      // success -> clear attempts
      mfaAttempts.set(username, { attempts: 0, lockedUntil: null });
      return NextResponse.json({ ok: true });
    }

    // failure -> increment attempts
    const entry = incrementMfaAttempts(username);
    if (entry.lockedUntil) {
      return NextResponse.json({ ok: false, error: "locked" }, { status: 403 });
    }

    return NextResponse.json({ ok: false, error: "invalid_code", attempts: entry.attempts }, { status: 401 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}
