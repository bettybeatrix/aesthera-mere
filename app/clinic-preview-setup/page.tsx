import { Suspense } from "react";
import { notFound } from "next/navigation";
import PreviewPasswordForm from "./PreviewPasswordForm";

export const metadata = {
  title: "Set up Betty Preview access",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ClinicPreviewSetupPage() {
  if (process.env.VERCEL_ENV !== "preview" || process.env.AESTHERA_ISOLATED_PREVIEW !== "true") notFound();
  return (
    <main className="mx-auto max-w-xl px-5 py-12 text-[#304534]">
      <h1 className="font-seasons text-4xl">Set up Betty Preview access</h1>
      <p className="mt-4 font-montserrat text-sm">Choose a password for the isolated test account.</p>
      <Suspense fallback={null}><PreviewPasswordForm /></Suspense>
    </main>
  );
}
