import { redirect } from "next/navigation";

export default function AdminLoginPage() {
  if (process.env.VERCEL_ENV === "preview" && process.env.PREVIEW_ADMIN_AUTH_BYPASS === "true") {
    redirect("/admin");
  }
  return (
    <main className="mx-auto max-w-xl px-5 py-12 text-[#304534] sm:px-8">
      <h1 className="font-seasons text-4xl">Admin sign in</h1>
      <p className="mt-6 font-montserrat text-sm">Sign-in is unavailable until the clinic administrator account is configured for this environment.</p>
    </main>
  );
}
