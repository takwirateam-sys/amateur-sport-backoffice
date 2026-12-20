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

  // Keep these as separate queries: PostgREST embedded relations depend on
  // relationship metadata being available for the current schema cache.
  const { data: templates, error: templatesError } = await supabase
    .from("notification_templates")
    .select(
      "id, code, description, is_active, internal_enabled, push_enabled, updated_at"
    )
    .order("code");

  if (templatesError) {
    console.error("[admin/notifications] Failed to load templates", {
      code: templatesError.code,
      message: templatesError.message,
      details: templatesError.details,
      hint: templatesError.hint,
    });
    throw new Error("Impossible de charger les modèles de notifications.");
  }

  const templateIds = (templates ?? []).map((template) => template.id);

  const { data: translations, error: translationsError } =
    templateIds.length > 0
      ? await supabase
          .from("notification_translations")
          .select("id, template_id, language_code, title, body, updated_at")
          .in("template_id", templateIds)
      : { data: [], error: null };

  if (translationsError) {
    console.error("[admin/notifications] Failed to load translations", {
      code: translationsError.code,
      message: translationsError.message,
      details: translationsError.details,
      hint: translationsError.hint,
    });
    throw new Error("Impossible de charger les traductions des notifications.");
  }

  const translationsByTemplate = new Map<
    string,
    NonNullable<NotificationTemplate["notification_translations"]>
  >();

  for (const translation of translations ?? []) {
    const current = translationsByTemplate.get(translation.template_id) ?? [];
    current.push({
      id: translation.id,
      language_code: translation.language_code,
      title: translation.title,
      body: translation.body,
      updated_at: translation.updated_at,
    });
    translationsByTemplate.set(translation.template_id, current);
  }

  const initialTemplates: NotificationTemplate[] = (templates ?? []).map(
    (template) => ({
      ...template,
      notification_translations:
        translationsByTemplate.get(template.id) ?? [],
    })
  );

  return <NotificationsManagement initialTemplates={initialTemplates} />;
}
