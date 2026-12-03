import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DashboardShell } from "@/components/layout/DashboardShell";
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
    <DashboardShell>
      <Suspense fallback={null}>
        <AdminGuard>{children}</AdminGuard>
      </Suspense>
    </DashboardShell>
  );
}
