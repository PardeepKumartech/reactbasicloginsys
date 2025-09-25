// app/challenge-2/success/page.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SuccessPage() {
  const router = useRouter();

  useEffect(() => {
    // Simulate clearing navbar: you can set a flag or just show dashboard content
    // For demo: keep token in localStorage and display success
  }, []);

  return (
    <div style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
      <h1>Login successful</h1>
      <p>Welcome to your mock dashboard.</p>

      <div style={{ marginTop: 12 }}>
        <button onClick={() => { localStorage.removeItem("auth_token"); sessionStorage.clear(); router.push("/"); }}>
          Logout
        </button>
      </div>
    </div>
  );
}
