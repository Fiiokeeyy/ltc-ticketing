"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  useInView,
} from "framer-motion";

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  className?: string;
}

export function FadeIn({
  children,
  delay = 0,
  direction = "up",
  className = "",
}: FadeInProps) {
  const shouldReduceMotion = useReducedMotion();

  const offset = shouldReduceMotion
    ? { x: 0, y: 0 }
    : direction === "up"
      ? { x: 0, y: 18 }
      : direction === "down"
        ? { x: 0, y: -18 }
        : direction === "left"
          ? { x: 18, y: 0 }
          : direction === "right"
            ? { x: -18, y: 0 }
            : { x: 0, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.42,
        delay: delay / 1000,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.07,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxLayerProps {
  children: React.ReactNode;
  offset?: number;
  axis?: "y" | "x";
  className?: string;
}

export function ParallaxLayer({
  children,
  offset = 44,
  axis = "y",
  className = "",
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const delta = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [-offset, offset],
  );

  return (
    <div ref={ref} className={className}>
      <motion.div style={axis === "x" ? { x: delta } : { y: delta }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Hand-drawn Pencil Underline Stroke + Stage Orange Text Highlight
 */
export function HighlighterWipe({
  children,
  className = "",
  color = "#f97316",
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative z-10 text-orange-500">{children}</span>
      <svg
        viewBox="0 0 260 16"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full"
        aria-hidden="true"
      >
        <motion.path
          d="M4 11c72-7 168-7 252 0"
          fill="none"
          stroke={color}
          strokeWidth="4.5"
          strokeLinecap="round"
          initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </span>
  );
}

/**
 * Lightweight Counting Number triggered once on viewport entry
 */
export function CountingNumber({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  formatId = false,
  durationMs = 850,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  formatId?: boolean;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const currentDisplayRef = useRef(0);

  useEffect(() => {
    if (!isInView || shouldReduceMotion) {
      currentDisplayRef.current = value;
      return;
    }

    const fromValue = currentDisplayRef.current;
    const delta = value - fromValue;
    if (delta === 0) return;

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = fromValue + delta * eased;
      currentDisplayRef.current = nextVal;
      setDisplay(nextVal);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        currentDisplayRef.current = value;
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, value, durationMs, shouldReduceMotion]);

  const shownValue = shouldReduceMotion ? value : display;
  const formatted =
    decimals > 0
      ? shownValue.toFixed(decimals)
      : formatId
        ? Math.round(shownValue).toLocaleString("id-ID")
        : String(Math.round(shownValue));

  return (
    <span ref={ref} className="font-sans tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
