"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <Link href="/" className={styles.logo}>
            AEON
          </Link>
          <Link href="/showcase" className={styles.link}>
            Showcase
          </Link>
        </div>
        <button
          className={styles.iconButton}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? (
            <span className={styles.icon}>✕</span>
          ) : (
            <span className={styles.icon}>☰</span>
          )}
        </button>

        {/* Menu */}
        <div className={`${styles.menu} ${open ? styles.open : ""}`}>
          <Link href="/docs" className={styles.link}>Docs</Link>
          <Link href="/blog" className={styles.link}>Blog</Link>
          <Link href="/analytics" className={styles.link}>Analytics</Link>
          <Link href="/commerce" className={styles.link}>Commerce</Link>
          <Link href="/templates" className={styles.link}>Templates</Link>
          <Link href="/enterprise" className={styles.link}>Enterprise</Link>

          <input
            type="text"
            placeholder="Search..."
            className={styles.search}
          />

          <Link href="/challenge-2/username" className={styles.login}>
            Login
          </Link>
        </div>
      </div>
      {open && <div className={styles.backdrop} onClick={() => setOpen(false)} />}
    </nav>
  );
}
