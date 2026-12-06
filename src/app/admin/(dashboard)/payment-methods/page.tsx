import AdminHeroSection from "@/components/admin/AdminHeroSection";
import PaymentMethodClient from "./PaymentMethodClient";
import { getPaymentMethods } from "@/actions/paymentMethodActions";
import MobileMenuButtonWrapper from "@/components/admin/MobileMenuButtonWrapper";
import LiveSync from "@/components/LiveSync";

export const dynamic = "force-dynamic";

export default async function AdminPaymentMethodsPage() {
  const result = await getPaymentMethods();
  const paymentMethods = result.success && result.data ? result.data : [];

  return (
    <div>
      <AdminHeroSection
        title="Metode Pembayaran"
        description="Kelola daftar metode pembayaran yang tersedia untuk customer"
      />
      <MobileMenuButtonWrapper />
      <div className="w-full p-4 sm:p-6 lg:p-8">
        <LiveSync topics={["payment-methods"]} intervalMs={8000} />
        <PaymentMethodClient initialPaymentMethods={paymentMethods} />
      </div>
    </div>
  );
}
