"use client";

import { motion } from "framer-motion";

interface Section {
  heading: string | null;
  lines: string[];
}

// Headings that typically appear in Hebrew/English CVs
const HEADING_RE =
  /^(#{1,3}\s+.+|[A-Zא-ת][A-Zא-ת\s]{2,}:?\s*$|.{2,30}:$)/;

function parseResume(text: string): Section[] {
  const lines = text.split("\n");
  const sections: Section[] = [];
  let current: Section = { heading: null, lines: [] };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (current.lines.length) current.lines.push("");
      continue;
    }

    const isHeading =
      HEADING_RE.test(line) &&
      line.length < 60 &&
      !line.startsWith("-") &&
      !line.startsWith("•");

    if (isHeading && current.lines.length > 0) {
      sections.push(current);
      current = { heading: line.replace(/^#+\s*/, "").replace(/:$/, ""), lines: [] };
    } else if (isHeading && current.heading === null && current.lines.length === 0) {
      current.heading = line.replace(/^#+\s*/, "").replace(/:$/, "");
    } else {
      current.lines.push(line);
    }
  }
  if (current.lines.length || current.heading) sections.push(current);
  return sections.filter((s) => s.heading || s.lines.some((l) => l.trim()));
}

function extractName(text: string): string {
  const first = text.split("\n").find((l) => l.trim());
  if (!first) return "";
  const candidate = first.trim().replace(/^#+\s*/, "");
  // Likely a name if short and has no colons or bullets
  if (candidate.length < 50 && !candidate.includes(":") && !candidate.startsWith("-")) {
    return candidate;
  }
  return "";
}

interface Props {
  text: string;
}

export default function ResumeCard({ text }: Props) {
  const name = extractName(text);
  const sections = parseResume(text);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="cream-card"
      style={{ padding: "28px 32px", direction: "rtl" }}
    >
      {/* Name header */}
      {name && (
        <div
          style={{
            borderBottom: "2px solid rgba(15,39,68,0.15)",
            paddingBottom: 16,
            marginBottom: 20,
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontSize: 26,
              fontWeight: 700,
              color: "#0f2744",
            }}
          >
            {name}
          </h2>
          <span
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: 11,
              color: "#64c8ff",
              letterSpacing: "0.1em",
            }}
          >
            ✦ HANGAR PROFILE
          </span>
        </div>
      )}

      {/* Sections */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {sections.map((sec, i) => {
          // Skip the name if it was already shown as header
          if (i === 0 && sec.heading === name && sec.lines.every((l) => !l.trim())) return null;

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              {sec.heading && sec.heading !== name && (
                <h3
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#e85d75",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    marginBottom: 8,
                    borderBottom: "1px solid rgba(232,93,117,0.2)",
                    paddingBottom: 4,
                  }}
                >
                  {sec.heading}
                </h3>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {sec.lines
                  .filter((l) => l !== "")
                  .map((line, j) => (
                    <p
                      key={j}
                      style={{
                        fontSize: 14,
                        lineHeight: 1.65,
                        color: "#1e3a5f",
                        paddingRight: line.startsWith("-") || line.startsWith("•") ? 0 : 0,
                      }}
                    >
                      {line.startsWith("-") || line.startsWith("•") ? (
                        <>
                          <span style={{ color: "#e85d75", marginLeft: 6 }}>▸</span>
                          {line.replace(/^[-•]\s*/, "")}
                        </>
                      ) : (
                        line
                      )}
                    </p>
                  ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
