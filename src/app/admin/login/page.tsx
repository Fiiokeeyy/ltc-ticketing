import { redirect } from "next/navigation";

interface AdminLoginRedirectProps {
  searchParams: Promise<{ from?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginRedirectProps) {
  const { from } = await searchParams;
  const params = new URLSearchParams({ portal: "staff" });
  if (from && from.startsWith("/") && !from.startsWith("//")) {
    params.set("from", from);
  }
  redirect(`/login?${params.toString()}`);
}
