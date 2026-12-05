"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ticket, ShieldCheck } from "lucide-react";
import LoginRequiredModal from "@/components/modal/LoginRequiredModal";

interface HeroOrderButtonProps {
  isLoggedIn: boolean;
  userRole?: string | null;
  label?: string;
}

export default function HeroOrderButton({
  isLoggedIn,
  userRole,
  label = "Pesan Tiket Sekarang",
}: HeroOrderButtonProps) {
  const router = useRouter();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const isStaff = userRole === "admin" || userRole === "gate";

  const handleClick = () => {
    if (userRole === "admin") {
      router.push("/admin");
      return;
    }
    if (userRole === "gate") {
      router.push("/admin/scanner");
      return;
    }
    if (isLoggedIn) {
      router.push("/tiket");
    } else {
      setShowAuthModal(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="neu-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold cursor-pointer"
      >
        {isStaff ? (
          <ShieldCheck className="h-4 w-4" />
        ) : (
          <Ticket className="h-4 w-4" />
        )}
        {userRole === "admin"
          ? "Buka Dashboard Admin"
          : userRole === "gate"
            ? "Buka Scanner Gate"
            : label}
      </button>

      <LoginRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        redirectTarget="/tiket"
      />
    </>
  );
}
