
import { Suspense } from "react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import OrganizerManagement from "@/features/organizers/components/OrganizerManagement";

export default function OrganizersPage() {
  return (
    <Suspense fallback={<PageSkeleton cards={2} rows={5} />}>
      <OrganizerManagement />
    </Suspense>
  );
}
