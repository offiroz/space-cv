"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import GalaxyBackground from "@/components/GalaxyBackground";
import Astronaut from "@/components/Astronaut";
import { loadResume } from "@/lib/storage";

// ─── Types ────────────────────────────────────────

type Step = 1 | 2 | 3 | 4;

interface StepConfig {
  id: Step;
  code: string;
  label: string;
  guide: React.ReactNode;
}

const STEPS: StepConfig[] = [
  {
    id: 1,
    code: "01 // MISSION",
    label: "תיאור משרה",
    guide: (
      <>
        <strong style={{ color: "#e85d75" }}>שלב 1 — Mission</strong>
        <br />
        הדבק את תיאור המשרה המלא שאליה אתה רוצה להגיש
      </>
    ),
  },
  {
    id: 2,
    code: "02 // PROFILE",
    label: "קורות חיים",
    guide: (
      <>
        <strong style={{ color: "#e85d75" }}>שלב 2 — Profile</strong>
        <br />
        הדבק את קורות החיים המלאים שלך
      </>
    ),
  },
  {
    id: 3,
    code: "03 // ADAPT",
    label: "קורות חיים מותאמים",
    guide: (
      <>
        <strong style={{ color: "#2d8a55" }}>שלב 3 — Adapt</strong>
        <br />
        הקורות חיים שלך מותאמים למשרה.
        <br />
        הורד כקובץ Word או העתק את הטקסט.
      </>
    ),
  },
  {
    id: 4,
    code: "04 // ANALYZE",
    label: "ניתוח התאמה",
    guide: (
      <>
        <strong style={{ color: "#64c8ff" }}>שלב 4 — Analyze</strong>
        <br />
        ניתוח מפורט: ציון התאמה, כישורים שיש ושחסרים, המלצות.
      </>
    ),
  },
];

// ─── Step nav ─────────────────────────────────────

function StepNav({
  current,
  done,
  onGo,
}: {
  current: Step;
  done: Set<Step>;
  onGo: (s: Step) => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        gap: 10,
        flexWrap: "wrap",
        justifyContent: "center",
        marginBottom: 28,
      }}
    >
      {STEPS.map((s) => (
        <button
          key={s.id}
          onClick={() => onGo(s.id)}
          className={`step-btn ${
            current === s.id ? "active" : done.has(s.id) ? "done" : ""
          }`}
        >
          {done.has(s.id) && current !== s.id ? "✓ " : ""}
          {s.code}
        </button>
      ))}
    </div>
  );
}

// ─── Main page ────────────────────────────────────

export default function Airlock() {
  const [step, setStep] = useState<Step>(1);
  const [jobDesc, setJobDesc] = useState("");
  const [resume, setResume] = useState("");
  const [tailored, setTailored] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Set<Step>>(new Set());
  const [hangarLoaded, setHangarLoaded] = useState(false);

  // Auto-load base resume from Hangar
  useEffect(() => {
    const stored = loadResume();
    if (stored) {
      setResume(stored);
      setHangarLoaded(true);
    }
  }, []);

  const markDone = (s: Step) => setDone((prev) => new Set([...prev, s]));

  // ── Tailor ──────────────────────────────────────
  const handleTailor = useCallback(async () => {
    if (!jobDesc.trim() || !resume.trim()) {
      setError("יש למלא גם תיאור משרה וגם קורות חיים לפני ההתאמה");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, job_description: jobDesc }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "שגיאה בשרת");
      setTailored(data.tailored_resume);
      markDone(3);
      setStep(3);
    } catch (e) {
      setError(e instanceof Error ? e.message : "שגיאה לא ידועה");
    } finally {
      setLoading(false);
    }
  }, [jobDesc, resume]);

  // ── Analyze ─────────────────────────────────────
  const handleAnalyze = useCallback(async () => {
    if (!jobDesc.trim() || !resume.trim()) {
      setError("יש למלא תיאור משרה וקורות חיים לפני הניתוח");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume,
          job_description: jobDesc,
          tailored_resume: tailored || resume,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "שגיאה בשרת");
      setAnalysis(data.analysis);
      markDone(4);
      setStep(4);
    } catch (e) {
      setError(e instanceof Error ? e.message : "שגיאה לא ידועה");
    } finally {
      setLoading(false);
    }
  }, [jobDesc, resume, tailored]);

  // ── Download DOCX ────────────────────────────────
  const handleDownload = useCallback(async () => {
    if (!tailored) return;
    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: tailored }),
      });
      if (!res.ok) throw new Error("שגיאה ביצירת הקובץ");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tailored-resume.docx";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "שגיאה בהורדה");
    }
  }, [tailored]);

  // ── Copy ─────────────────────────────────────────
  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setError(""); // clear error area briefly reused as success hint
    });
  }, []);

  // ── Step navigation ──────────────────────────────
  const goToStep = (s: Step) => {
    if (s === 1) { markDone(1); setStep(1); return; }
    if (s === 2) { markDone(1); markDone(2); setStep(2); return; }
    if (s === 3) {
      if (!tailored) { handleTailor(); return; }
      setStep(3);
      return;
    }
    if (s === 4) {
      if (!analysis) { handleAnalyze(); return; }
      setStep(4);
    }
  };

  const astronautState = loading ? "loading" : done.has(step) ? "success" : "idle";
  const currentStep = STEPS.find((s) => s.id === step)!;

  return (
    <div style={{ minHeight: "100vh", padding: "28px 20px 60px", position: "relative" }}>
      <GalaxyBackground />

      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 28,
          maxWidth: 1300,
          margin: "0 auto 28px",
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
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {hangarLoaded && (
            <span
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: 11,
                color: "#64c8ff",
                background: "rgba(100,200,255,0.1)",
                border: "1px solid rgba(100,200,255,0.3)",
                borderRadius: 50,
                padding: "4px 12px",
                letterSpacing: "0.08em",
              }}
            >
              🛠 HANGAR LOADED
            </span>
          )}
          <Link href="/hangar" className="step-btn" style={{ textDecoration: "none", fontSize: 11 }}>
            🛠 Hangar
          </Link>
        </div>
      </div>

      {/* Step navigation */}
      <div style={{ maxWidth: 1300, margin: "0 auto" }}>
        <StepNav current={step} done={done} onGo={goToStep} />
      </div>

      {/* Error toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              maxWidth: 600,
              margin: "0 auto 16px",
              padding: "12px 20px",
              background: "rgba(232, 93, 117, 0.15)",
              border: "1px solid rgba(232, 93, 117, 0.5)",
              borderRadius: 10,
              color: "#e85d75",
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: 13,
              textAlign: "center",
            }}
          >
            ⚠ {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main grid */}
      <div
        style={{
          maxWidth: 1300,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr 260px",
          gap: 20,
          alignItems: "start",
        }}
      >
        {/* ── Content card ───────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.35 }}
            className="cream-card"
            style={{ padding: 28 }}
          >
            <h2
              style={{
                fontFamily: "var(--font-playfair), serif",
                fontSize: 22,
                fontWeight: 600,
                marginBottom: 20,
                color: "#0f2744",
              }}
            >
              {currentStep.label}
            </h2>

            {/* ── Step 1: Job description ── */}
            {step === 1 && (
              <>
                <textarea
                  className="cv-textarea"
                  placeholder="הדבק כאן את תיאור המשרה המלא..."
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                />
                <div style={{ display: "flex", gap: 12, marginTop: 16, justifyContent: "flex-end" }}>
                  <button
                    className="btn-launch"
                    onClick={() => { markDone(1); setStep(2); }}
                    disabled={!jobDesc.trim()}
                  >
                    המשך ← Profile
                  </button>
                </div>
              </>
            )}

            {/* ── Step 2: Resume ── */}
            {step === 2 && (
              <>
                <textarea
                  className="cv-textarea"
                  placeholder="הדבק כאן את קורות החיים המלאים שלך..."
                  value={resume}
                  onChange={(e) => setResume(e.target.value)}
                />
                <div style={{ display: "flex", gap: 12, marginTop: 16, justifyContent: "space-between" }}>
                  <button className="step-btn" onClick={() => setStep(1)}>
                    ← חזור
                  </button>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      className="btn-launch"
                      onClick={handleTailor}
                      disabled={loading || !resume.trim()}
                      style={{ background: "linear-gradient(135deg, #e85d75, #c0395a)" }}
                    >
                      {loading ? "מעבד..." : "התאם קורות חיים →"}
                    </button>
                    <button
                      className="btn-launch"
                      onClick={handleAnalyze}
                      disabled={loading || !resume.trim()}
                      style={{ background: "linear-gradient(135deg, #4a90d9, #2c6fb5)" }}
                    >
                      {loading ? "מנתח..." : "נתח התאמה →"}
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* ── Step 3: Tailored result ── */}
            {step === 3 && (
              <>
                {loading ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "60px 0" }}>
                    <div className="spinner" />
                    <p style={{ fontFamily: "var(--font-space-mono), monospace", fontSize: 13, color: "#0f2744" }}>
                      Claude מתאים את קורות החיים...
                    </p>
                  </div>
                ) : (
                  <>
                    <textarea
                      className="cv-textarea"
                      value={tailored}
                      readOnly
                      style={{ minHeight: 460 }}
                    />
                    <div style={{ display: "flex", gap: 12, marginTop: 16, justifyContent: "space-between", flexWrap: "wrap" }}>
                      <button className="step-btn" onClick={() => setStep(2)}>← חזור</button>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <button
                          className="step-btn done"
                          onClick={() => handleCopy(tailored)}
                        >
                          📋 העתק
                        </button>
                        <button
                          className="step-btn done"
                          onClick={handleDownload}
                        >
                          ⬇ הורד Word
                        </button>
                        <button
                          className="btn-launch"
                          onClick={handleAnalyze}
                          disabled={loading}
                          style={{ background: "linear-gradient(135deg, #4a90d9, #2c6fb5)" }}
                        >
                          נתח התאמה →
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            {/* ── Step 4: Analysis ── */}
            {step === 4 && (
              <>
                {loading ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "60px 0" }}>
                    <div className="spinner" />
                    <p style={{ fontFamily: "var(--font-space-mono), monospace", fontSize: 13, color: "#0f2744" }}>
                      מנתח את ההתאמה...
                    </p>
                  </div>
                ) : (
                  <>
                    <textarea
                      className="cv-textarea"
                      value={analysis}
                      readOnly
                      style={{ minHeight: 460 }}
                    />
                    <div style={{ display: "flex", gap: 12, marginTop: 16, justifyContent: "space-between" }}>
                      <button className="step-btn" onClick={() => setStep(3)}>← חזור</button>
                      <button
                        className="step-btn done"
                        onClick={() => handleCopy(analysis)}
                      >
                        📋 העתק
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* ── Astronaut sidebar ───────────────────────── */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Astronaut state={astronautState} guideText={currentStep.guide} />
        </motion.div>
      </div>
    </div>
  );
}
