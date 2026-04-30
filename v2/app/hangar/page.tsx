"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import GalaxyBackground from "@/components/GalaxyBackground";
import ResumeCard from "@/components/ResumeCard";
import { saveResume, loadResume, clearResume } from "@/lib/storage";

type View = "input" | "preview";

export default function Hangar() {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  const [view, setView] = useState<View>("input");
  const [toast, setToast] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // Load persisted resume on mount
  useEffect(() => {
    const stored = loadResume();
    if (stored) {
      setText(stored);
      setSaved(true);
      setView("preview");
    }
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleSave = useCallback(() => {
    if (!text.trim()) return;
    saveResume(text.trim());
    setSaved(true);
    setView("preview");
    showToast("קורות החיים נשמרו בהנגר ✓");
  }, [text]);

  const handleClear = useCallback(() => {
    clearResume();
    setText("");
    setSaved(false);
    setView("input");
    showToast("הנגר נוקה");
  }, []);

  const handleFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      setText(content);
      showToast(`${file.name} נטען בהצלחה`);
    };
    reader.readAsText(file, "utf-8");
    // Reset so the same file can be re-selected
    e.target.value = "";
  }, []);

  return (
    <div style={{ minHeight: "100vh", padding: "28px 20px 80px", position: "relative" }}>
      <GalaxyBackground />

      {/* ── Header nav ─────────────────────────── */}
      <div
        style={{
          maxWidth: 1300,
          margin: "0 auto 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Link
          href="/"
          style={{
            fontFamily: "var(--font-playfair), serif",
            fontSize: 26,
            fontWeight: 700,
            color: "#f5f0e8",
            textDecoration: "none",
          }}
          className="glow-sky"
        >
          Space<span style={{ color: "#e85d75" }}>CV</span>
        </Link>

        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/hangar" className="step-btn active" style={{ textDecoration: "none" }}>
            🛠 Hangar
          </Link>
          <Link href="/airlock" className="step-btn done" style={{ textDecoration: "none" }}>
            🚀 Mission Control
          </Link>
        </div>
      </div>

      {/* ── Page title ──────────────────────────── */}
      <div style={{ maxWidth: 1300, margin: "0 auto 28px" }}>
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontSize: "clamp(28px, 5vw, 42px)",
              fontWeight: 700,
              marginBottom: 8,
            }}
            className="glow-sky"
          >
            The Hangar
          </h1>
          <p
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: 12,
              color: "rgba(100,200,255,0.7)",
              letterSpacing: "0.1em",
            }}
          >
            &gt; BASE RESUME STORAGE — LOADED INTO EVERY MISSION
          </p>
        </motion.div>
      </div>

      {/* ── Toast ───────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              maxWidth: 500,
              margin: "0 auto 20px",
              padding: "11px 20px",
              background: "rgba(100, 200, 255, 0.12)",
              border: "1px solid rgba(100, 200, 255, 0.4)",
              borderRadius: 10,
              color: "#64c8ff",
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: 13,
              textAlign: "center",
            }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── View toggle ─────────────────────────── */}
      {text && (
        <div
          style={{
            maxWidth: 1300,
            margin: "0 auto 20px",
            display: "flex",
            gap: 10,
          }}
        >
          <button
            className={`step-btn ${view === "input" ? "active" : ""}`}
            onClick={() => setView("input")}
          >
            ✏ עריכה
          </button>
          <button
            className={`step-btn ${view === "preview" ? "active" : ""}`}
            onClick={() => setView("preview")}
          >
            👁 תצוגה מקדימה
          </button>
        </div>
      )}

      {/* ── Main grid ───────────────────────────── */}
      <div
        style={{
          maxWidth: 1300,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: view === "preview" && text ? "1fr 1fr" : "1fr",
          gap: 24,
          alignItems: "start",
        }}
      >
        {/* Input panel — always shown; preview hidden on preview-only */}
        <AnimatePresence mode="wait">
          {(view === "input" || !text) && (
            <motion.div
              key="input"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3 }}
              className="cream-card"
              style={{ padding: 28 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 18,
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <h2
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: 20,
                    fontWeight: 600,
                    color: "#0f2744",
                  }}
                >
                  קורות חיים בסיסיים
                </h2>

                {/* File upload */}
                <button
                  className="step-btn"
                  onClick={() => fileRef.current?.click()}
                  style={{ fontSize: 12 }}
                >
                  📎 העלה קובץ .txt
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".txt,text/plain"
                  style={{ display: "none" }}
                  onChange={handleFile}
                />
              </div>

              <textarea
                className="cv-textarea"
                placeholder="הדבק כאן את קורות החיים המלאים שלך...&#10;&#10;זהו 'תיק הציוד' שלך — הבסיס לכל המשימות הבאות."
                value={text}
                onChange={(e) => setText(e.target.value)}
                style={{ minHeight: 480 }}
              />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 18,
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                {saved && (
                  <button
                    className="step-btn"
                    onClick={handleClear}
                    style={{ color: "#e85d75", borderColor: "rgba(232,93,117,0.4)" }}
                  >
                    🗑 נקה הנגר
                  </button>
                )}
                <div style={{ display: "flex", gap: 10, marginRight: "auto" }}>
                  {text.trim() && (
                    <button
                      className="step-btn done"
                      onClick={() => setView("preview")}
                    >
                      👁 תצוגה מקדימה
                    </button>
                  )}
                  <button
                    className="btn-launch"
                    onClick={handleSave}
                    disabled={!text.trim()}
                  >
                    💾 שמור בהנגר
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Preview panel */}
        <AnimatePresence>
          {view === "preview" && text && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.35 }}
            >
              <ResumeCard text={text} />

              {/* Action row below preview */}
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  marginTop: 16,
                  justifyContent: "flex-end",
                  flexWrap: "wrap",
                }}
              >
                <button
                  className="step-btn"
                  onClick={() => setView("input")}
                >
                  ✏ ערוך
                </button>
                <Link href="/airlock" className="btn-launch" style={{ textDecoration: "none" }}>
                  🚀 Launch Mission
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Empty state ──────────────────────────── */}
      {!text && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          style={{
            maxWidth: 480,
            margin: "60px auto 0",
            textAlign: "center",
            fontFamily: "var(--font-space-mono), monospace",
            fontSize: 13,
            color: "rgba(245,240,232,0.4)",
            lineHeight: 1.8,
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 16 }}>🛸</div>
          <p>ההנגר ריק.</p>
          <p>הדבק את קורות החיים שלך למעלה כדי לשמור אותם.</p>
          <p style={{ marginTop: 8 }}>
            הם יטענו אוטומטית בכל משימה חדשה.
          </p>
        </motion.div>
      )}
    </div>
  );
}
