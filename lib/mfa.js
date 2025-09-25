// lib/mfa.js
export function generateMfaCode(secret) {
  // Simple mock: last 6 digits of hash
  const timestamp = Math.floor(Date.now() / 30000); // 30s window
  const hash = Buffer.from(secret + timestamp).toString("base64");
  return hash.replace(/\D/g, "").slice(0, 6).padEnd(6, "0");
}