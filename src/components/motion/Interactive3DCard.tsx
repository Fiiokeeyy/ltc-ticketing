"use client";

interface Interactive3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Solid card wrapper without pointer-tracking wobble.
 * Keeps depth through clean Neomorphic/elevated shadows and subtle border contrast.
 */
export default function Interactive3DCard({
  children,
  className = "",
}: Interactive3DCardProps) {
  return <div className={`print:transform-none ${className}`}>{children}</div>;
}
