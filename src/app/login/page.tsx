import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "@/components/Header";
import { PageBackground } from "@/components/PageBackground";
import { AuthForm } from "@/components/auth/AuthForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Вход",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="relative ved-screen bg-ved-navy">
      <PageBackground />
      <Header />
      <div className="relative z-10 px-4 py-16 md:px-12">
        <Suspense fallback={<p className="text-center text-white/50">Загрузка...</p>}>
          <AuthForm mode="login" />
        </Suspense>
      </div>
    </main>
  );
}
