
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { authorizeAdmin } from "@/lib/auth/authorize-admin";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await authorizeAdmin();

  if (!user) {
    redirect("/login?error=unauthorized");
  }

  return (
    <div className="min-h-screen bg-[#F9FAF8]">
      <Sidebar />

      <div className="min-h-screen pl-[264px]">
        <Header />

        <main className="p-5 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
