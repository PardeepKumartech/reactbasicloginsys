
"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function PasswordStep() {
  const [password, setPassword] = useState<string>("");
  const [err, setErr] = useState<string>("");
  const router = useRouter();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");

    const username = sessionStorage.getItem("auth_username");
    const secureWord = sessionStorage.getItem("auth_secureWord");

    if (!username || !secureWord) {
      setErr("Missing username or secure word. Go back to step 1.");
      return;
    }

    try {
      const hashed = await hashPassword(password);

      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, hashedPassword: hashed, secureWord }),
      });

      const data: { ok: boolean; token?: string; error?: string } = await res.json();

      if (!data.ok || !data.token) {
        setErr(data.error || "Login failed");
        return;
      }

      // Save token and go to MFA step
      localStorage.setItem("auth_token", data.token);
      sessionStorage.setItem("auth_username", username);
     

      router.push("/challenge-2/mfa");
    } catch (err) {
      console.error(err);
      setErr("Server error");
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "32px auto", padding: 16 }}>
      <h1>Login — Step 2: Password</h1>

      <form onSubmit={onSubmit}>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        <div style={{ marginTop: 12 }}>
          <button type="submit">Login</button>
        </div>
      </form>

      {err && <p style={{ color: "red" }}>{err}</p>}
    </div>
  );
}
