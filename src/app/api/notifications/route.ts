import { NextResponse } from "next/server";
import { z } from "zod";

import { authorizeAdmin } from "@/lib/auth/authorize-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUnsupportedNotificationVariables } from "@/features/notifications/lib/template-variables";

const templateUpdateSchema = z.object({
  kind: z.literal("template"),
  id: z.string().uuid(),
  changes: z
    .object({
      is_active: z.boolean().optional(),
      internal_enabled: z.boolean().optional(),
      push_enabled: z.boolean().optional(),
    })
    .strict()
    .refine((value) => Object.keys(value).length > 0),
});

const translationUpdateSchema = z.object({
  kind: z.literal("translation"),
  template_id: z.string().uuid(),
  language_code: z.enum(["fr", "ar-TN"]),
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(500),
});

const updateSchema = z.discriminatedUnion("kind", [
  templateUpdateSchema,
  translationUpdateSchema,
]);

export async function PATCH(request: Request) {
  const admin = await authorizeAdmin();

  if (!admin) {
    return NextResponse.json(
      { error: "Accès réservé aux administrateurs." },
      { status: 403 }
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corps de requête invalide." },
      { status: 400 }
    );
  }

  const parsed = updateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  if (parsed.data.kind === "template") {
    const { data, error } = await supabase
      .from("notification_templates")
      .update({
        ...parsed.data.changes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", parsed.data.id)
      .select("id, is_active, internal_enabled, push_enabled, updated_at")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Impossible de mettre à jour ce modèle." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Modèle de notification introuvable." },
        { status: 404 }
      );
    }

    return NextResponse.json({ template: data });
  }

  const { data: template, error: templateError } = await supabase
    .from("notification_templates")
    .select("code")
    .eq("id", parsed.data.template_id)
    .maybeSingle();

  if (templateError || !template) {
    return NextResponse.json(
      { error: "Modèle de notification introuvable." },
      { status: 404 }
    );
  }

  const unsupportedVariables = getUnsupportedNotificationVariables(
    template.code,
    parsed.data.title,
    parsed.data.body
  );

  if (unsupportedVariables.length > 0) {
    return NextResponse.json(
      {
        error: `Variables inconnues ou indisponibles pour cet événement : ${unsupportedVariables.join(", ")}`,
        variables: unsupportedVariables,
      },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("notification_translations")
    .upsert(
      {
        template_id: parsed.data.template_id,
        language_code: parsed.data.language_code,
        title: parsed.data.title,
        body: parsed.data.body,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "template_id,language_code" }
    )
    .select("id, template_id, language_code, title, body, updated_at")
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Impossible d'enregistrer cette traduction." },
      { status: 500 }
    );
  }

  return NextResponse.json({ translation: data });
}
