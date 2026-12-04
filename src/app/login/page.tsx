import { Suspense } from "react";
import AuthDoubleSlider from "@/components/auth/AuthDoubleSlider";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-[#eef0f4] p-12 text-center text-sm text-zinc-600">
          Memuat halaman masuk...
        </div>
      }
    >
      <AuthDoubleSlider initialMode="login" />
    </Suspense>
  );
}
