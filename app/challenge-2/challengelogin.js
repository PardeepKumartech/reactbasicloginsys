// pages/challenge-2.js
import Navbar from "../components/Navbar";
import Link from "next/link";

export default function Challenge2() {
  return (
    <>
      <Navbar />
      <main style={{ maxWidth: 1100, margin: "24px auto", padding: "0 16px" }}>
        <h1>Challenge 2</h1>
        <p>This is the destination for the Login button.</p>
        <p><Link href="/">← Back to home</Link></p>
      </main>
    </>
  );
}