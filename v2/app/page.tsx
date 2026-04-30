"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import GalaxyBackground from "@/components/GalaxyBackground";

const FEATURES = [
  { icon: "✦", label: "התאמה חכמה בעזרת AI" },
  { icon: "✦", label: "ניתוח ציון התאמה" },
  { icon: "✦", label: "הורדה כקובץ Word" },
];

export default function Launchpad() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <GalaxyBackground />

      {/* Logo */}
      <motion.h1
        initial={{ opacity: 0, y: -36 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        style={{
          fontFamily: "var(--font-playfair), Georgia, serif",
          fontSize: "clamp(52px, 10vw, 88px)",
          fontWeight: 700,
          letterSpacing: "-1px",
          marginBottom: 12,
        }}
        className="glow-sky"
      >
        Space<span style={{ color: "#e85d75" }}>CV</span>
      </motion.h1>

      {/* Tagline */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.8 }}
        style={{
          fontFamily: "var(--font-space-mono), monospace",
          fontSize: "clamp(11px, 2.2vw, 14px)",
          color: "#64c8ff",
          marginBottom: 48,
          letterSpacing: "0.1em",
        }}
      >
        &gt;&gt; LAUNCHING YOUR CAREER INTO ORBIT_
      </motion.p>

      {/* Floating astronaut */}
      <motion.div
        animate={{ y: [0, -16, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        style={{ marginBottom: 44 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/astronaut-running.gif"
          alt="Astronaut"
          style={{
            width: 200,
            height: 200,
            borderRadius: 20,
            filter: "drop-shadow(0 0 24px rgba(100,200,255,0.4))",
          }}
        />
      </motion.div>

      {/* Feature pills */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          justifyContent: "center",
          marginBottom: 48,
        }}
      >
        {FEATURES.map((f) => (
          <span
            key={f.label}
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: 12,
              padding: "7px 16px",
              borderRadius: 50,
              border: "1px solid rgba(100, 200, 255, 0.35)",
              color: "#64c8ff",
              background: "rgba(100, 200, 255, 0.07)",
              letterSpacing: "0.05em",
            }}
          >
            {f.icon} {f.label}
          </span>
        ))}
      </motion.div>

      {/* CTA buttons */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.2, duration: 0.5, type: "spring", stiffness: 200 }}
        style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}
      >
        <Link href="/hangar" className="step-btn done" style={{ textDecoration: "none", fontSize: 14, padding: "12px 28px" }}>
          🛠 &nbsp;The Hangar
        </Link>
        <Link href="/airlock" className="btn-launch" style={{ textDecoration: "none" }}>
          🚀 &nbsp;Launch Mission
        </Link>
      </motion.div>

      {/* Bottom credit */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.35 }}
        transition={{ delay: 2, duration: 1 }}
        style={{
          position: "absolute",
          bottom: 20,
          fontFamily: "var(--font-space-mono), monospace",
          fontSize: 11,
          letterSpacing: "0.1em",
        }}
      >
        POWERED BY CLAUDE AI
      </motion.p>
    </main>
  );
}
