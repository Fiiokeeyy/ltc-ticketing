import { Suspense } from "react";
import AuthDoubleSlider from "@/components/auth/AuthDoubleSlider";

interface LoginPageProps {
  searchParams: Promise<{ portal?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { portal } = await searchParams;
  const initialPortal = portal === "staff" ? "staff" : "customer";

  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-[#eef0f4] p-12 text-center text-sm text-zinc-600">
          Memuat halaman masuk...
        </div>
      }
    >
      <AuthDoubleSlider initialMode="login" initialPortal={initialPortal} />
    </Suspense>
  );
}
