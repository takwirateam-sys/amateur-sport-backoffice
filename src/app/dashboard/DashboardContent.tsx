
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
export default async function DashboardContent({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await connection();
  const supabase = await createClient();

  // 1. Vérifier la session
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 2. Vérifier que l'utilisateur est administrateur
  const { data: admin, error } = await supabase
    .from("admins")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

    if (error) {
    console.error("ADMIN CHECK ERROR:", error);
    return (
        <div className="p-8 text-red-600">
        <h2>Erreur de vérification administrateur</h2>
        <pre className="mt-4 whitespace-pre-wrap">
            {JSON.stringify(error, null, 2)}
        </pre>
        </div>
    );
    }

    if (!admin) {
    console.error("USER NOT FOUND IN ADMINS:", user.id);
    redirect("/login?error=unauthorized");
    }
  // 3. Afficher le dashboard
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="pl-64">
        <Header />
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}
