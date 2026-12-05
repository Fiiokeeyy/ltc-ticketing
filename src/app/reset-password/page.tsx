import { validateResetTokenAction } from "@/actions/passwordResetActions";
import ResetPasswordClient from "@/components/auth/ResetPasswordClient";

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string }>;
}

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token = "" } = await searchParams;
  const check = await validateResetTokenAction(token);

  return (
    <ResetPasswordClient
      token={token}
      isValidToken={check.valid}
      initialError={check.error}
    />
  );
}
