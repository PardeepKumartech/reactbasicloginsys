// app/challenge-2/mfa/page.tsx
"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function MfaStep() {
  const [code, setCode] = useState<string>("");
  const [err, setErr] = useState<string>("");
  const router = useRouter();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");

    const username = sessionStorage.getItem("auth_username");
    if (!username) {
      setErr("No username stored");
      return;
    }

    try {
      const res = await fetch("/api/verifyMfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, code }),
      });

      const data: { ok: boolean; error?: string } = await res.json();

      if (!data.ok) {
        setErr(data.error || "Invalid code");
        return;
      }
      router.push("/challenge-2/success");
    } catch (err) {
      console.error(err);
      setErr("Server error");
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "32px auto", padding: 16 }}>
      <h1>Login — Step 3: MFA</h1>
      <p>
        Enter the 6-digit code from your Authenticator (or the mock code generated server-side).
      </p>

      <form onSubmit={onSubmit}>
        <label>
          Code
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            maxLength={6}
          />
        </label>
        <div style={{ marginTop: 12 }}>
          <button type="submit">Verify & Continue</button>
        </div>
      </form>

      {err && <p style={{ color: "red" }}>{err}</p>}
    </div>
  );
}
