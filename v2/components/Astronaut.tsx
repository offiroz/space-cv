"use client";

import { motion, type TargetAndTransition } from "framer-motion";

type AstronautState = "idle" | "loading" | "success";

interface Props {
  state?: AstronautState;
  guideText?: React.ReactNode;
}

const FLOAT: TargetAndTransition = {
  y: [0, -14, 0],
  transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut" as const },
};

const PULSE: TargetAndTransition = {
  scale: [1, 1.04, 1],
  transition: { duration: 1.1, repeat: Infinity, ease: "easeInOut" as const },
};

export default function Astronaut({ state = "idle", guideText }: Props) {
  const animation = state === "loading" ? PULSE : FLOAT;

  return (
    <div className="cream-card p-6 flex flex-col items-center gap-5 h-full">
      {/* Astronaut image */}
      <motion.div animate={animation}>
        <img
          src="/astronaut-running.gif"
          alt="Astronaut"
          width={200}
          height={200}
          style={{ borderRadius: 12, display: "block" }}
        />
      </motion.div>

      {/* State badge */}
      <motion.div
        key={state}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontFamily: "var(--font-space-mono), monospace",
          fontSize: 12,
          color:
            state === "success"
              ? "#2d8a55"
              : state === "loading"
              ? "#e85d75"
              : "#64c8ff",
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background:
              state === "success"
                ? "#2d8a55"
                : state === "loading"
                ? "#e85d75"
                : "#64c8ff",
            boxShadow: `0 0 6px currentColor`,
            animation:
              state === "loading"
                ? "cursor-blink 0.7s step-end infinite"
                : "none",
          }}
        />
        {state === "success"
          ? "MISSION COMPLETE"
          : state === "loading"
          ? "PROCESSING..."
          : "STANDING BY"}
      </motion.div>

      {/* Guidance text */}
      {guideText && (
        <motion.div
          key={String(guideText)}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            textAlign: "center",
            fontSize: 14,
            lineHeight: 1.65,
            color: "#1e3a5f",
          }}
        >
          {guideText}
        </motion.div>
      )}
    </div>
  );
}
