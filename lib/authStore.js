// lib/authStore.js
// Shared in-memory store across API routes (development/demo only)

const crypto = require("crypto");

// In-memory maps
// username -> { secureWord, issuedAt (ms), secret }
const secureStore = new Map();

// username -> { attempts, lockedUntil (ms) }
const mfaAttempts = new Map();

// username -> lastMfaCode (string) -- store last generated code
const lastMfaCode = new Map();

// username -> lastSecureRequestTs (ms) for rate limiting (10s)
const lastRequestTs = new Map();

// constants
const SECURE_WORD_TTL_MS = 60_000; // 60s
const RATE_LIMIT_MS = 10_000; // 10s
const MFA_MAX_ATTEMPTS = 3;

// server secret for HMAC (in real app use env var)
const SERVER_SECRET = process.env.AUTH_SERVER_SECRET || "dev-server-secret-please-change";

function generateSecureWord(username) {
  const ts = Date.now();
  const hmac = crypto.createHmac("sha256", SERVER_SECRET);
  hmac.update(`${username}:${ts}:${crypto.randomBytes(8).toString("hex")}`);
  return { secureWord: hmac.digest("hex").slice(0, 10), issuedAt: ts }; // shorter word for display
}

function generateMfaSecret(username) {
  // generate random secret per user
  return crypto.createHmac("sha256", SERVER_SECRET).update(username + ":" + Date.now() + Math.random()).digest("hex");
}

function generateTotpCode(secret, windowSecs = 30) {
  // simple TOTP-like generator: HMAC(secret, floor(now/windowSecs)) -> 6 digit
  const counter = Math.floor(Date.now() / 1000 / windowSecs);
  const hmac = crypto.createHmac("sha1", secret).update(String(counter)).digest("hex");
  // Turn 40 hex chars into an int and mod 1_000_000
  const num = parseInt(hmac.slice(-8), 16) % 1_000_000;
  return num.toString().padStart(6, "0");
}

function storeSecureWord(username, secureWord, issuedAt, secret) {
  secureStore.set(username, { secureWord, issuedAt, secret });
  lastRequestTs.set(username, Date.now());
  // generate and store an MFA code now (simulate sending to authenticator)
  const code = generateTotpCode(secret);
  lastMfaCode.set(username, code);
  // reset attempts
  mfaAttempts.set(username, { attempts: 0, lockedUntil: null });
}

function validateSecureWord(username, secureWord) {
  const entry = secureStore.get(username);
  if (!entry) return { ok: false, reason: "no_secure_word" };
  if (entry.secureWord !== secureWord) return { ok: false, reason: "mismatch" };
  if (Date.now() - entry.issuedAt > SECURE_WORD_TTL_MS) return { ok: false, reason: "expired" };
  return { ok: true, secret: entry.secret };
}

function incrementMfaAttempts(username) {
  const e = mfaAttempts.get(username) || { attempts: 0, lockedUntil: null };
  e.attempts = (e.attempts || 0) + 1;
  if (e.attempts >= MFA_MAX_ATTEMPTS) {
    // lock for 5 minutes
    e.lockedUntil = Date.now() + 5 * 60 * 1000;
  }
  mfaAttempts.set(username, e);
  return e;
}

function generateMfaCode(secret) {
  // Simple mock: last 6 digits of hash
  const timestamp = Math.floor(Date.now() / 30000); // 30s window
  const hash = Buffer.from(secret + timestamp).toString("base64");
  return hash.replace(/\D/g, "").slice(0, 6).padEnd(6, "0");
}

function canRequestSecureWord(username) {
  const last = lastRequestTs.get(username);
  if (!last) return { ok: true };
  if (Date.now() - last < RATE_LIMIT_MS) {
    return { ok: false, waitMs: RATE_LIMIT_MS - (Date.now() - last) };
  }
  return { ok: true };
}

module.exports = {
  secureStore,
  mfaAttempts,
  lastMfaCode,
  lastRequestTs,
  SECURE_WORD_TTL_MS,
  RATE_LIMIT_MS,
  MFA_MAX_ATTEMPTS,
  generateSecureWord,
  generateMfaSecret,
  generateTotpCode,
  storeSecureWord,
  validateSecureWord,
  incrementMfaAttempts,
  canRequestSecureWord,
  generateMfaCode,
};
