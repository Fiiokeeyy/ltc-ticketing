"use client";

import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import LenisProvider from "@/components/motion/LenisProvider";
import Navbar from "./Navbar";
import Footer from "./Footer";

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export default function LayoutWrapper({ children }: LayoutWrapperProps) {
  const pathname = usePathname();

  const hideChrome =
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/lupa-password" ||
    pathname === "/reset-password";

  const hideNavbarOnly = pathname.startsWith("/dashboard");

  if (hideChrome) {
    return (
      <MotionConfig reducedMotion="user">
        <LenisProvider>{children}</LenisProvider>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <LenisProvider>
        {!hideNavbarOnly && (
          <div className="print:hidden">
            <Navbar />
            <div className="h-[64px]" aria-hidden="true" />
          </div>
        )}
        {children}
        <div className="print:hidden">
          <Footer />
        </div>
      </LenisProvider>
    </MotionConfig>
  );
}
