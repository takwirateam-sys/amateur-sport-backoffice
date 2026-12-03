
import { TrendingUp } from "lucide-react";

type Activity = {
  label: string;
  count: number;
};

export default function MatchActivityChart({
  activity,
}: {
  activity: Activity[];
}) {
  const maxActivity = Math.max(
    ...activity.map((item) => item.count),
    1
  );

  return (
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

      <div className="mt-8 flex h-48 items-end justify-around gap-1 sm:gap-3">
        {activity.map((item) => (
          <div
            key={item.label}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
          >
            <span className="text-xs font-semibold text-[#123D32]">
              {item.count}
            </span>

            <div className="flex h-36 w-full items-end justify-center">
              <div
                className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-[#19A66A] to-[#2BE898] transition-all"
                style={{
                  height: `${Math.max(
                    (item.count / maxActivity) * 100,
                    4
                  )}%`,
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
  );
}
