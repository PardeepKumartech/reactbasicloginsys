
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UsernameStep() {
  const [username, setUsername] = useState("");
  const [secureInfo, setSecureInfo] = useState(null);
  const [error, setError] = useState("");
  const router = useRouter();

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/getSecureWord", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "failed");
        return;
      }
      // store in sessionStorage to pass between steps
      sessionStorage.setItem("auth_username", data.username);
      sessionStorage.setItem("auth_secureWord", data.secureWord);
      sessionStorage.setItem("auth_issuedAt", String(data.issuedAt));
      setSecureInfo(data);
    } catch (err) {
      console.error(err);
      setError("server error");
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "32px auto", padding: 16 }}>
      <h1>Login — Step 1: Username</h1>
      <form onSubmit={onSubmit}>
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} required />
        </label>
        <div style={{ marginTop: 12 }}>
          <button type="submit">Get Secure Word</button>
        </div>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {secureInfo && (
        <div style={{ marginTop: 18, padding: 12, border: "1px solid #ddd" }}>
          <p><strong>Secure word:</strong> <code>{secureInfo.secureWord}</code></p>
          <p style={{ color: "#b00" }}>Expires in 60 seconds.</p>
          <div style={{ marginTop: 8 }}>
            <button onClick={() => router.push("/challenge-2/password")}>Next: Password</button>
          </div>
        </div>
      )}
    </div>
  );
}
