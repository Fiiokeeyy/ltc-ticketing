"use client";

import { ReactNode } from "react";
import { FadeIn, ParallaxLayer } from "@/components/motion/MotionPrimitives";
import { PencilAnnotation } from "@/components/Theater3DIcons";

interface PageHeroProps {
  pencilNote?: string;
  pencilAccent?: string;
  badge?: ReactNode;
  title: ReactNode;
  description: string;
  children?: ReactNode;
  maxWidth?: "3xl" | "4xl";
  size?: "default" | "large";
}

export default function PageHero({
  pencilNote,
  pencilAccent,
  badge,
  title,
  description,
  children,
  maxWidth = "3xl",
  size = "default",
}: PageHeroProps) {
  const containerMaxWidth = maxWidth === "4xl" ? "max-w-5xl" : "max-w-4xl";

  return (
    <section
      className={`relative overflow-hidden bg-white ${
        size === "large" ? "py-14 sm:py-20" : "py-10 sm:py-14"
      }`}
    >
      {/* Parallax Theater Stage Concentric Spotlight Rings */}
      <ParallaxLayer
        offset={55}
        className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-60"
      >
        <svg
          viewBox="0 0 800 800"
          className="h-[640px] w-[640px] text-zinc-200 sm:h-[820px] sm:w-[820px]"
          aria-hidden="true"
        >
          <circle
            cx="400"
            cy="400"
            r="210"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="6 8"
          />
          <circle
            cx="400"
            cy="400"
            r="340"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="6 10"
          />
        </svg>
      </ParallaxLayer>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className={`mx-auto ${containerMaxWidth} text-center`}>
          {pencilNote ? (
            <FadeIn direction="down" className="mb-5">
              <PencilAnnotation text={pencilNote} accent={pencilAccent} />
            </FadeIn>
          ) : badge ? (
            <FadeIn direction="down" className="mb-5">
              <PencilAnnotation
                text={typeof badge === "string" ? badge : "LTC Indonesia"}
                accent="Panggung Teater"
              />
            </FadeIn>
          ) : null}

          <FadeIn direction="up" delay={50}>
            <h1 className="font-display text-4xl font-bold tracking-tight text-[#111827] sm:text-5xl lg:text-6xl">
              {title}
            </h1>
          </FadeIn>

          <FadeIn direction="up" delay={110}>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              {description}
            </p>
          </FadeIn>

          {children && (
            <FadeIn direction="up" delay={160}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                {children}
              </div>
            </FadeIn>
          )}
        </div>
      </div>
    </section>
  );
}
