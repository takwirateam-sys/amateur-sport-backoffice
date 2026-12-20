
"use client";

import Link from "next/link";
import Image from "next/image";
import type { Ref } from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  UserRound,
  ChartNoAxesCombined,
  Settings,
  ShieldCheck,
  MapPin,
  BellRing,
  X,
} from "lucide-react";

const navigation = [
  {
    label: "Tableau de bord",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Gestion des stades",
    href: "/dashboard/stadiums",
    icon: MapPin,
  },
  {
    label: "Matchs",
    href: "/dashboard/matches",
    icon: CalendarDays,
  },
  {
    label: "Responsables",
    href: "/dashboard/organizers",
    icon: ShieldCheck,
  },
  {
    label: "Joueurs",
    href: "/dashboard/players",
    icon: UserRound,
  },
  {
    label: "Notifications",
    href: "/dashboard/notifications",
    icon: BellRing,
  },
];

export function Sidebar({ ref, menuOpen = false, onNavigate }: {
  ref?: Ref<HTMLElement>;
  menuOpen?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside
      ref={ref}
      id="dashboard-sidebar"
      className={`fixed inset-y-0 left-0 z-50 flex w-[264px] max-w-[calc(100vw-2rem)] flex-col border-r border-[#E2E8E0] bg-white text-[#1A2E26] transition-transform duration-200 lg:z-40 lg:max-w-none lg:translate-x-0 lg:visible ${menuOpen ? "translate-x-0 visible" : "invisible -translate-x-full"}`}
    >

      {/* Logo */}
      <div className="flex h-[84px] shrink-0 items-center gap-3 border-b border-[#ECEFEA] px-6">
        <Image
          src="/takwira-logo.png"
          alt=""
          width={44}
          height={44}
          className="h-11 w-11 rounded-2xl object-contain"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-[19px] font-extrabold tracking-[0.08em] text-[#123D32]">
              TAKWIRA
            </p>
            <span className="rounded bg-[#E8F5E9] px-1.5 py-0.5 text-[9px] font-bold text-[#123D32]">
              TN
            </span>
          </div>
          <button type="button" onClick={onNavigate} aria-label="Fermer le menu" className="rounded-lg p-2 text-[#526259] hover:bg-[#F6F8F5] lg:hidden">
            <X size={20} />
          </button>
          <p className="mt-0.5 text-[11px] font-medium text-[#19A66A]">
            Espace Administration
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-7">
        <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-[#8A9B91]">
          Menu principal
        </p>

        <div className="space-y-1.5">
          {navigation.map((item) => {
            const Icon = item.icon;

            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-3 transition-all duration-200 ${
                  active
                    ? "border border-[#D4EDE0] bg-[#F0F9F4] text-[#123D32] shadow-sm"
                    : "border border-transparent text-[#526259] hover:bg-[#F6F8F5] hover:text-[#123D32]"
                }`}
              >
                <Icon
                  size={19}
                  strokeWidth={active ? 2.3 : 1.8}
                  className={
                    active
                      ? "text-[#19A66A]"
                      : "text-[#829187] group-hover:text-[#19A66A]"
                  }
                />

                <span className="flex-1 text-[13px] font-semibold">
                  {item.label}
                </span>

                {active && (
                  <span className="h-2 w-2 rounded-full bg-[#19A66A]" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-[#ECEFEA] p-4">
        <Link
          href="/settings"
          onClick={onNavigate}
          className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition ${
            pathname.startsWith("/settings")
              ? "bg-[#F0F9F4] text-[#123D32]"
              : "text-[#526259] hover:bg-[#F6F8F5]"
          }`}
        >
          <Settings size={19} className="text-[#829187]" />
          Paramètres
        </Link>

        <p className="mt-4 border-t border-[#ECEFEA] pt-4 text-[10px] font-medium tracking-wide text-[#91A096]">
          TAKWIRA Admin · V1.0
        </p>
      </div>
    </aside>
  );
}
