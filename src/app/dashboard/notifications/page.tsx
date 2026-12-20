import { connection } from "next/server";
import { redirect } from "next/navigation";

import { authorizeAdmin } from "@/lib/auth/authorize-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import NotificationsManagement, {
  type NotificationTemplate,
} from "@/features/notifications/components/NotificationsManagement";

export const metadata = {
  title: "Notifications | TAKWIRA Admin",
};

export default async function NotificationsPage() {
  await connection();

  const admin = await authorizeAdmin();
  if (!admin) redirect("/login?error=unauthorized");

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("notification_templates")
    .select(
      "id, code, description, is_active, internal_enabled, push_enabled, updated_at, notification_translations(id, language_code, title, body, updated_at)"
    )
    .order("code");

  if (error) {
    throw new Error("Impossible de charger les modèles de notifications.");
  }

  return (
    <NotificationsManagement
      initialTemplates={(data ?? []) as NotificationTemplate[]}
    />
  );
}
