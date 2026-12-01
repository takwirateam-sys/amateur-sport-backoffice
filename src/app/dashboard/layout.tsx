import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { authorizeAdmin } from "@/lib/auth/authorize-admin";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  await connection();
  const user = await authorizeAdmin();

  if (!user) {
    redirect("/login?error=unauthorized");
  }

  return <>{children}</>;
}

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#F9FAF8]">
      <Sidebar />

      <div className="min-h-screen pl-[264px]">
        <Header />

        <main className="p-5 sm:p-8">
          <Suspense fallback={null}>
            <AdminGuard>{children}</AdminGuard>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
