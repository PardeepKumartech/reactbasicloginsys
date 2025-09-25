// pages/index.js
import Navbar from "../../components/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main style={{ maxWidth: 1100, margin: "24px auto", padding: "0 16px" }}>
        <h2>Welcome — Challenge 1</h2>
        <p>This page demonstrates the basic navbar. Click the Login button to go to Challenge 2.</p>
      </main>
    </>
  );
}