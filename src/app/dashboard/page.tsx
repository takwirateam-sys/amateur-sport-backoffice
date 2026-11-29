
import {
  Users,
  ShieldCheck,
  CalendarDays,
  Trophy,
  MapPin,
  Goal,
  TrendingUp,
  Clock3,
} from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { Suspense } from "react";
import { connection } from "next/server";
import PageSkeleton from "@/components/ui/PageSkeleton";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

const statusLabels: Record<string, string> = {
  draft: "Brouillon",
  published: "Publié",
  cancelled: "Annulé",
  completed: "Terminé",
};

const statusStyles: Record<string, string> = {
  draft: "bg-amber-50 text-amber-700",
  published: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-rose-50 text-rose-700",
  completed: "bg-slate-100 text-slate-600",
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<PageSkeleton cards={6} />}
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await connection();

  const supabase = createAdminClient();

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    playersResult,
    organizersResult,
    matchesResult,
    publishedResult,
    completedResult,
    venuesResult,
    pitchesResult,
    recentResult,
    activityResult,
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("is_player", true),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("is_organizer", true),
    supabase.from("matches").select("id", { count: "exact", head: true }),
    supabase.from("matches").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("matches").select("id", { count: "exact", head: true }).eq("status", "completed"),
    supabase.from("venues").select("id", { count: "exact", head: true }),
    supabase.from("pitches").select("id", { count: "exact", head: true }),
    supabase.from("matches").select("id, title_fr, starts_at, status, format").order("created_at", { ascending: false }).limit(6),
    supabase.from("matches").select("created_at").gte("created_at", sixMonthsAgo.toISOString()),
  ]);

  const stats = [
    {
      label: "Joueurs inscrits",
      value: playersResult.count ?? 0,
      icon: Users,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Responsables",
      value: organizersResult.count ?? 0,
      icon: ShieldCheck,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Total des matchs",
      value: matchesResult.count ?? 0,
      icon: CalendarDays,
      color: "bg-violet-50 text-violet-700",
    },
    {
      label: "Matchs terminés",
      value: completedResult.count ?? 0,
      icon: Trophy,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Stades",
      value: venuesResult.count ?? 0,
      icon: MapPin,
      color: "bg-teal-50 text-teal-700",
    },
    {
      label: "Terrains",
      value: pitchesResult.count ?? 0,
      icon: Goal,
      color: "bg-lime-50 text-lime-700",
    },
  ];

  const activity = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(sixMonthsAgo);
    date.setMonth(sixMonthsAgo.getMonth() + index);

    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

    const count = (activityResult.data ?? []).filter((match) => {
      if (!match.created_at) return false;
      return match.created_at.slice(0, 7) === monthKey;
    }).length;

    return {
      label: new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(date),
      count,
    };
  });

  const maxActivity = Math.max(...activity.map((item) => item.count), 1);
  const recentMatches = recentResult.data ?? [];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-[#19A66A]">VUE D’ENSEMBLE</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#123D32]">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            Bienvenue sur votre espace d’administration TAKWIRA.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E2E8E0] bg-white px-4 py-2.5 text-sm text-[#5C6E65] shadow-sm">
          <Clock3 size={16} />
          {new Intl.DateTimeFormat("fr-FR", {
            dateStyle: "long",
          }).format(new Date())}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E2E8E0] bg-white p-5 shadow-[0_4px_20px_rgba(18,61,50,0.04)] transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#5C6E65]">
                  {stat.label}
                </p>
                <div className={`rounded-xl p-2.5 ${stat.color}`}>
                  <Icon size={19} />
                </div>
              </div>
              <p className="mt-5 text-3xl font-bold tracking-tight text-[#123D32]">
                {stat.value.toLocaleString("fr-FR")}
              </p>
              <p className="mt-1 text-xs text-[#8A9890]">
                Données actualisées depuis Supabase
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-[#E2E8E0] bg-white p-6 shadow-[0_4px_20px_rgba(18,61,50,0.04)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-[#123D32]">
                Activité des matchs
              </h2>
              <p className="mt-1 text-sm text-[#8A9890]">
                Matchs créés sur les six derniers mois
              </p>
            </div>
            <div className="rounded-xl bg-[#E8F5E9] p-2.5 text-[#19A66A]">
              <TrendingUp size={20} />
            </div>
          </div>

          <div className="mt-8 flex h-48 items-end justify-around gap-3">
            {activity.map((item) => (
              <div key={item.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-semibold text-[#123D32]">
                  {item.count}
                </span>
                <div className="flex h-36 w-full items-end justify-center">
                  <div
                    className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-[#19A66A] to-[#2BE898] transition-all"
                    style={{
                      height: `${Math.max((item.count / maxActivity) * 100, 4)}%`,
                    }}
                  />
                </div>
                <span className="text-xs capitalize text-[#8A9890]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8E0] bg-[#123D32] p-6 text-white shadow-[0_4px_20px_rgba(18,61,50,0.10)]">
          <p className="text-sm font-medium text-[#A7D9C0]">
            MATCHS PUBLIÉS
          </p>
          <p className="mt-3 text-5xl font-bold">
            {(publishedResult.count ?? 0).toLocaleString("fr-FR")}
          </p>
          <p className="mt-2 text-sm text-[#C5D8CF]">
            Matchs actuellement visibles par les joueurs.
          </p>
          <div className="mt-8 h-px bg-white/15" />
          <div className="mt-5 flex items-center justify-between text-sm">
            <span className="text-[#C5D8CF]">Matchs terminés</span>
            <span className="font-semibold">
              {completedResult.count ?? 0}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-[#C5D8CF]">Total des matchs</span>
            <span className="font-semibold">
              {matchesResult.count ?? 0}
            </span>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E2E8E0] bg-white shadow-[0_4px_20px_rgba(18,61,50,0.04)]">
        <div className="flex items-center justify-between border-b border-[#ECEFEA] px-6 py-5">
          <div>
            <h2 className="font-bold text-[#123D32]">Derniers matchs</h2>
            <p className="mt-1 text-sm text-[#8A9890]">
              Les six derniers matchs créés
            </p>
          </div>
          <CalendarDays size={20} className="text-[#19A66A]" />
        </div>

        {recentMatches.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <CalendarDays className="mx-auto text-[#A7B4AC]" size={30} />
            <p className="mt-3 font-medium text-[#123D32]">
              Aucun match pour le moment
            </p>
            <p className="mt-1 text-sm text-[#8A9890]">
              Les nouveaux matchs apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#ECEFEA]">
            {recentMatches.map((match) => (
              <div
                key={match.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#123D32]">
                    {match.title_fr}
                  </p>
                  <p className="mt-1 text-xs text-[#8A9890]">
                    {formatDate(match.starts_at)} · {match.format}
                  </p>
                </div>
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                    statusStyles[match.status] ?? "bg-slate-100 text-slate-600"
                  }`}
                >
                  {statusLabels[match.status] ?? match.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
