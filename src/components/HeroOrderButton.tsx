"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ticket } from "lucide-react";
import LoginRequiredModal from "@/components/modal/LoginRequiredModal";

interface HeroOrderButtonProps {
  isLoggedIn: boolean;
  label?: string;
}

export default function HeroOrderButton({
  isLoggedIn,
  label = "Pesan Tiket Sekarang",
}: HeroOrderButtonProps) {
  const router = useRouter();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleClick = () => {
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
        className="neu-btn-primary inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold cursor-pointer"
      >
        <Ticket className="h-4 w-4" />
        {label}
      </button>

      <LoginRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        redirectTarget="/tiket"
      />
    </>
  );
}
