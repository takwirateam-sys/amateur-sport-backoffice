
import { Suspense } from "react";
import { connection } from "next/server";

import PageSkeleton from "@/components/ui/PageSkeleton";
import { getDashboardData } from "@/features/dashboard/services/dashboard.service";

import DashboardHeader from "@/features/dashboard/components/DashboardHeader";
import DashboardStats from "@/features/dashboard/components/DashboardStats";
import MatchActivityChart from "@/features/dashboard/components/MatchActivityChart";
import DashboardMatchSummary from "@/features/dashboard/components/DashboardMatchSummary";
import RecentMatches from "@/features/dashboard/components/RecentMatches";

async function DashboardContent() {
  await connection();

  const data = await getDashboardData();

  const activity = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(data.sixMonthsAgo);
    date.setMonth(date.getMonth() + index);

    const monthKey = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    const count = data.activityData.filter(
      (match) =>
        match.created_at?.slice(0, 7) === monthKey
    ).length;

    return {
      label: new Intl.DateTimeFormat("fr-FR", {
        month: "short",
      }).format(date),
      count,
    };
  });

  return (
    <div className="space-y-8">
      <DashboardHeader />

      <DashboardStats
        players={data.players}
        organizers={data.organizers}
        matches={data.matches}
        completed={data.completed}
        venues={data.venues}
        pitches={data.pitches}
      />

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <MatchActivityChart activity={activity} />

        <DashboardMatchSummary
          published={data.published}
          completed={data.completed}
          matches={data.matches}
        />
      </section>

      <RecentMatches matches={data.recentMatches} />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton cards={6} />}>
      <DashboardContent />
    </Suspense>
  );
}
