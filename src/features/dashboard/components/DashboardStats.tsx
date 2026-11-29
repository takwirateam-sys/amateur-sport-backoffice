
import {
  Users,
  ShieldCheck,
  CalendarDays,
  Trophy,
  MapPin,
  Goal,
} from "lucide-react";

type Props = {
  players: number;
  organizers: number;
  matches: number;
  completed: number;
  venues: number;
  pitches: number;
};

export default function DashboardStats({
  players,
  organizers,
  matches,
  completed,
  venues,
  pitches,
}: Props) {
  const stats = [
    { label: "Joueurs inscrits", value: players, icon: Users, color: "bg-emerald-50 text-emerald-700" },
    { label: "Responsables", value: organizers, icon: ShieldCheck, color: "bg-blue-50 text-blue-700" },
    { label: "Total des matchs", value: matches, icon: CalendarDays, color: "bg-violet-50 text-violet-700" },
    { label: "Matchs terminés", value: completed, icon: Trophy, color: "bg-amber-50 text-amber-700" },
    { label: "Stades", value: venues, icon: MapPin, color: "bg-teal-50 text-teal-700" },
    { label: "Terrains", value: pitches, icon: Goal, color: "bg-lime-50 text-lime-700" },
  ];

  return (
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
  );
}
