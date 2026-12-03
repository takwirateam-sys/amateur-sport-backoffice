
"use client";

import { useState, type Ref } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LogOut, ChevronRight, Menu } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const pageLabels: Record<string, string> = {
  "/dashboard": "Tableau de bord",
  "/dashboard/stadiums": "Gestion des stades",
  "/matches": "Matchs",
  "/organizers": "Responsables",
  "/players": "Joueurs",
  "/statistics": "Statistiques",
  "/settings": "Paramètres",
};

export function Header({ menuButtonRef, onMenuOpen, menuOpen = false }: {
  menuButtonRef?: Ref<HTMLButtonElement>;
  onMenuOpen?: () => void;
  menuOpen?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  const currentPage =
    pageLabels[pathname] ??
    Object.entries(pageLabels).find(
      ([path]) => path !== "/dashboard" && pathname.startsWith(`${path}/`)
    )?.[1] ??
    "Administration";

  async function handleLogout() {
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Erreur de déconnexion :", error.message);
      setLoading(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E2E8E0] bg-white/95 px-5 backdrop-blur-md sm:px-8">

      {/* Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button ref={menuButtonRef} type="button" onClick={onMenuOpen} aria-label="Ouvrir le menu" aria-controls="dashboard-sidebar" aria-expanded={menuOpen} className="shrink-0 rounded-xl p-2 text-[#5C6E65] transition hover:bg-[#F0F9F4] lg:hidden">
          <Menu size={22} />
        </button>
        <span className="hidden text-sm font-medium text-[#829187] sm:block">
          Espace administration
        </span>

        <ChevronRight
          size={17}
          className="hidden text-[#A7B3AA] sm:block"
        />

        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-bold text-[#123D32]">
            {currentPage}
          </span>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#19A66A]" />
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl p-2.5 text-[#5C6E65] transition hover:bg-[#F0F9F4] hover:text-[#123D32]"
        >
          <Bell size={20} strokeWidth={1.8} />
        </button>

        <div className="hidden h-8 w-px bg-[#E2E8E0] sm:block" />

        {/* Administrator */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#BDE7D0] bg-[#E8F5E9] text-sm font-bold text-[#123D32]">
            A
          </div>

          <div className="hidden min-w-0 sm:block">
            <p className="text-[12px] font-bold text-[#1A2E26]">
              Administrateur
            </p>
            <p className="text-[11px] font-medium text-[#19A66A]">
              Super Admin
            </p>
          </div>
        </div>

        <div className="hidden h-8 w-px bg-[#E2E8E0] sm:block" />

        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-[#E2E8E0] px-3 py-2.5 text-xs font-semibold text-[#526259] transition hover:border-[#123D32] hover:bg-[#F0F9F4] hover:text-[#123D32] disabled:opacity-50 sm:px-4"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">
            {loading ? "Déconnexion..." : "Déconnexion"}
          </span>
        </button>
      </div>
    </header>
  );
}
