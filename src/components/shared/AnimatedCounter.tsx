"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

interface AnimatedCounterProps {
  target: string;
  duration?: number;
}

export default function AnimatedCounter({
  target,
  duration = 2,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (!isInView) return;

    // Only animate pure numbers with an optional trailing suffix (e.g. "2022", "500+", "30").
    // Values with separators between digits like "24/7" should render verbatim.
    const match = target.trim().match(/^(\d+)([^0-9]*)$/);
    if (!match) {
      setDisplay(target);
      return;
    }

    const numericPart = parseInt(match[1], 10);
    const suffix = match[2] || "";

    const startTime = Date.now();
    const endTime = startTime + duration * 1000;

    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / (duration * 1000), 1);

      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * numericPart);

      setDisplay(`${current}${suffix}`);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [isInView, target, duration]);

  return <span ref={ref}>{display}</span>;
}
