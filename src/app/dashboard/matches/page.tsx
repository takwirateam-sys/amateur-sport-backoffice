
import { Suspense } from "react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import MatchManagement from "@/features/matches/components/MatchManagement";

export default function MatchesPage() {
  return (
    <Suspense fallback={<PageSkeleton cards={3} rows={6} />}>
      <MatchManagement />
    </Suspense>
  );
}
