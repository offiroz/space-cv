"use client";

import { useEffect, useRef } from "react";

export default function GalaxyBackground() {
  const starsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = starsRef.current;
    if (!container) return;

    const stars = Array.from({ length: 220 }, () => {
      const el = document.createElement("div");
      const size = Math.random() < 0.55 ? 1 : Math.random() < 0.8 ? 2 : 3;
      const duration = 2.5 + Math.random() * 4;
      const delay = Math.random() * 5;

      el.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: white;
        border-radius: 50%;
        top: ${Math.random() * 100}%;
        left: ${Math.random() * 100}%;
        animation: twinkle ${duration}s ease-in-out ${delay}s infinite;
        box-shadow: 0 0 ${size * 3}px rgba(255,255,255,0.7);
        pointer-events: none;
      `;
      return el;
    });

    stars.forEach((s) => container.appendChild(s));
    return () => stars.forEach((s) => s.remove());
  }, []);

  return (
    <>
      {/* Deep space gradient */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -30,
          background:
            "linear-gradient(150deg, #06101f 0%, #0d1f3c 40%, #0f2744 70%, #1a3558 100%)",
        }}
      />

      {/* Nebula colour washes */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -20,
          background: `
            radial-gradient(ellipse 70% 50% at 15% 25%, rgba(90, 50, 200, 0.22), transparent),
            radial-gradient(ellipse 55% 40% at 85% 65%, rgba(50, 80, 210, 0.18), transparent),
            radial-gradient(ellipse 45% 55% at 55% 10%, rgba(200, 50, 120, 0.12), transparent)
          `,
        }}
      />

      {/* Stars container */}
      <div
        ref={starsRef}
        aria-hidden
        style={{ position: "fixed", inset: 0, zIndex: -10 }}
      />
    </>
  );
}
