
import { Suspense } from "react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import StadiumManagement from "@/features/stadiums/components/StadiumManagement";

export default function StadiumsPage() {
  return (
    <Suspense fallback={<PageSkeleton cards={2} rows={5} />}>
      <StadiumManagement />
    </Suspense>
  );
}
