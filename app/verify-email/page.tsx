
import VerifyEmailForm from "./VerifyEmailForm";

export const instant = false;

type VerifyEmailPageProps = {
  searchParams: Promise<{
    token?: string;
  }>;
};

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const { token } = await searchParams;

  const validToken =
    typeof token === "string" && /^[a-f0-9]{64}$/i.test(token)
      ? token
      : "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FCEFDE] px-4 py-12">
      <VerifyEmailForm token={validToken} />
    </main>
  );
}
