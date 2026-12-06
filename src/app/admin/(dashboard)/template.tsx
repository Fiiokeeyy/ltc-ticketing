"use client";

import { motion, useReducedMotion } from "framer-motion";

export default function AdminTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {/* Bottom-Up Curtain Reveal on Admin Route Navigation (GPU only) */}
      <motion.div
        initial={{ scaleY: 1, opacity: 1 }}
        animate={{ scaleY: 0, opacity: 0 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "top center" }}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[9998] h-20 bg-[#111827]"
        aria-hidden="true"
      />

      {/* Smooth Fade Reveal Without Leaving CSS Transform on Ancestors */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}
