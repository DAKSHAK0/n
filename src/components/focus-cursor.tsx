"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

type CursorMode = "default" | "interactive" | "card";

function getCursorMode(target: EventTarget | null): CursorMode {
  if (!(target instanceof HTMLElement)) {
    return "default";
  }

  if (
    target.closest(
      "a, button, input, textarea, select, [data-cursor='interactive']",
    )
  ) {
    return "interactive";
  }

  if (target.closest("[data-cursor='card']")) {
    return "card";
  }

  return "default";
}

export function FocusCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 700, damping: 42, mass: 0.18 });
  const springY = useSpring(y, { stiffness: 700, damping: 42, mass: 0.18 });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(pointer: fine)");
    const updateEnabled = () => setEnabled(mediaQuery.matches);

    updateEnabled();
    mediaQuery.addEventListener("change", updateEnabled);

    return () => mediaQuery.removeEventListener("change", updateEnabled);
  }, []);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleMove = (event: MouseEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
    };

    const handleEnter = (event: MouseEvent) => {
      setVisible(true);
      setMode(getCursorMode(event.target));
    };

    const handleLeave = () => {
      setVisible(false);
      setMode("default");
    };

    const handleOver = (event: MouseEvent) => {
      setMode(getCursorMode(event.target));
    };

    window.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseover", handleOver);
    document.addEventListener("mouseenter", handleEnter);
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseover", handleOver);
      document.removeEventListener("mouseenter", handleEnter);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) {
    return null;
  }

  const ringScale = mode === "interactive" ? 1.55 : mode === "card" ? 1.22 : 1;
  const ringOpacity = visible ? 1 : 0;
  const ringBorderColor =
    mode === "interactive"
      ? "rgba(0, 229, 255, 0.72)"
      : mode === "card"
        ? "rgba(124, 92, 255, 0.48)"
        : "rgba(0, 229, 255, 0.36)";

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[120] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300 mix-blend-screen shadow-[0_0_22px_rgba(0,229,255,0.85)]"
        style={{ x: springX, y: springY }}
        animate={{
          opacity: ringOpacity,
          scale: mode === "interactive" ? 1.2 : 1,
          backgroundColor:
            mode === "card" ? "rgba(124, 92, 255, 0.95)" : "rgba(0, 229, 255, 0.95)",
        }}
        transition={{ type: "spring", stiffness: 380, damping: 24 }}
      />

      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[119] h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border bg-cyan-300/5 mix-blend-screen"
        style={{ x: springX, y: springY }}
        animate={{
          opacity: ringOpacity,
          scale: ringScale,
          borderColor: ringBorderColor,
          boxShadow:
            mode === "interactive"
              ? "0 0 30px rgba(0, 229, 255, 0.28)"
              : mode === "card"
                ? "0 0 26px rgba(124, 92, 255, 0.2)"
                : "0 0 22px rgba(0, 229, 255, 0.14)",
        }}
        transition={{ type: "spring", stiffness: 280, damping: 22 }}
      >
        <span className="absolute left-1/2 top-0 h-2 w-px -translate-x-1/2 bg-current/70" />
        <span className="absolute bottom-0 left-1/2 h-2 w-px -translate-x-1/2 bg-current/70" />
        <span className="absolute left-0 top-1/2 h-px w-2 -translate-y-1/2 bg-current/70" />
        <span className="absolute right-0 top-1/2 h-px w-2 -translate-y-1/2 bg-current/70" />
      </motion.div>
    </>
  );
}
