
import { Users, UserRound } from "lucide-react";

type Props = {
  total: number;
  filtered: number;
};

export default function OrganizerStats({ total, filtered }: Props) {
  const stats = [
    {
      label: "Total responsables",
      value: total,
      icon: Users,
    },
    {
      label: "Résultats affichés",
      value: filtered,
      icon: UserRound,
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#E2E8E0] bg-white p-5 shadow-[0_4px_20px_rgba(18,61,50,0.04)]"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#6B7B72]">
                  {stat.label}
                </p>
                <p className="mt-2 text-3xl font-bold text-[#123D32]">
                  {stat.value}
                </p>
              </div>

              <div className="rounded-2xl bg-[#E8F5E9] p-3 text-[#19A66A]">
                <Icon size={24} />
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
