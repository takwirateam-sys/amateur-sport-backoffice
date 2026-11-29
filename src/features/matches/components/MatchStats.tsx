
import {
  CalendarDays,
  Clock3,
  Trophy,
} from "lucide-react";

import type { Match } from "../types/match.types";

type Props = {
  matches: Match[];
};

export default function MatchStats({ matches }: Props) {
  const stats = [
    {
      label: "Total matchs",
      value: matches.length,
      icon: Trophy,
      color: "bg-[#E8F5E9] text-[#123D32]",
    },
    {
      label: "Publiés",
      value: matches.filter((m) => m.status === "published").length,
      icon: CalendarDays,
      color: "bg-[#E8F8EF] text-[#19A66A]",
    },
    {
      label: "Brouillons",
      value: matches.filter((m) => m.status === "draft").length,
      icon: Clock3,
      color: "bg-[#FEF3C7] text-[#B7791F]",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#E2E8E0] bg-white p-5 shadow-[0_4px_20px_rgba(18,61,50,0.04)]"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#6B7280]">
                {stat.label}
              </p>

              <div className={`rounded-xl p-2.5 ${stat.color}`}>
                <Icon size={19} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-[#123D32]">
              {stat.value}
            </p>
          </div>
        );
      })}
    </section>
  );
}
