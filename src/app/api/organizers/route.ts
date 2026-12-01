
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { authorizeAdmin } from "@/lib/auth/authorize-admin";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET() {
  try {
    if (!(await authorizeAdmin())) {
      return jsonError("Accès non autorisé.", 401);
    }

    const supabase = createAdminClient();

    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, full_name, created_at")
      .eq("is_organizer", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const organizers = await Promise.all(
      (profiles ?? []).map(async (profile) => {
        const { data } = await supabase.auth.admin.getUserById(profile.id);

        return {
          ...profile,
          phone: data.user?.phone ?? "",
        };
      })
    );

    return NextResponse.json({ organizers });
  } catch (error) {
    console.error("GET organizers:", error);
    return jsonError("Impossible de charger les organisateurs.", 500);
  }
}

export async function POST(request: Request) {
  try {
    if (!(await authorizeAdmin())) {
      return jsonError("Accès non autorisé.", 401);
    }

    const body = await request.json();
    const fullName = String(body.full_name ?? "").trim();
    const phone = String(body.phone ?? "").trim();

    if (fullName.length < 2) {
      return jsonError("Le nom doit contenir au moins 2 caractères.");
    }

    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      return jsonError("Le téléphone doit être au format international.");
    }

    const supabase = createAdminClient();

    const { data, error } = await supabase.auth.admin.createUser({
      phone,
      phone_confirm: false,
      user_metadata: { full_name: fullName },
    });

    if (error) return jsonError(error.message);

    const { error: profileError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: data.user.id,
          full_name: fullName,
          is_player: false,
          is_organizer: true,
        },
        { onConflict: "id" }
      );

    if (profileError) {
      await supabase.auth.admin.deleteUser(data.user.id);
      throw profileError;
    }

    return NextResponse.json(
      {
        organizer: {
          id: data.user.id,
          full_name: fullName,
          phone,
          created_at: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST organizers:", error);
    return jsonError("Impossible de créer cet organisateur.", 500);
  }
}

export async function PATCH(request: Request) {
  try {
    if (!(await authorizeAdmin())) {
      return jsonError("Accès non autorisé.", 401);
    }

    const body = await request.json();

    const id = String(body.id ?? "").trim();
    const fullName = String(body.full_name ?? "").trim();
    const phone = String(body.phone ?? "").trim();

    if (!id || fullName.length < 2) {
      return jsonError("Informations invalides.");
    }

    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      return jsonError("Numéro invalide.");
    }

    const supabase = createAdminClient();

    const { data: existing, error: existingError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", id)
      .eq("is_organizer", true)
      .maybeSingle();

    if (existingError) throw existingError;
    if (!existing) return jsonError("Organisateur introuvable.", 404);

    const { data: authData, error: authError } =
      await supabase.auth.admin.getUserById(id);

    if (authError || !authData.user) {
      return jsonError("Compte organisateur introuvable.", 404);
    }

    const updates: {
      user_metadata: Record<string, unknown>;
      phone?: string;
    } = {
      user_metadata: {
        ...authData.user.user_metadata,
        full_name: fullName,
      },
    };

    if (authData.user.phone !== phone) {
      updates.phone = phone;
    }

    const { error: updateAuthError } =
      await supabase.auth.admin.updateUserById(id, updates);

    if (updateAuthError) {
      return jsonError(updateAuthError.message);
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ full_name: fullName })
      .eq("id", id);

    if (profileError) throw profileError;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH organizers:", error);
    return jsonError("Impossible de modifier cet organisateur.", 500);
  }
}

export async function DELETE(request: Request) {
  try {
    if (!(await authorizeAdmin())) {
      return jsonError("Accès non autorisé.", 401);
    }

    const body = await request.json();
    const id = String(body.id ?? "").trim();

    if (!id) return jsonError("Identifiant manquant.");

    const supabase = createAdminClient();

    const { data: existing, error: existingError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", id)
      .eq("is_organizer", true)
      .maybeSingle();

    if (existingError) throw existingError;
    if (!existing) return jsonError("Organisateur introuvable.", 404);

    const [organizedMatches, createdMatches] = await Promise.all([
      supabase
        .from("matches")
        .select("id", { count: "exact", head: true })
        .eq("organizer_id", id),

      supabase
        .from("matches")
        .select("id", { count: "exact", head: true })
        .eq("created_by", id),
    ]);

    if (organizedMatches.error) throw organizedMatches.error;
    if (createdMatches.error) throw createdMatches.error;

    const hasHistory =
      (organizedMatches.count ?? 0) > 0 ||
      (createdMatches.count ?? 0) > 0;

    if (hasHistory) {
      return jsonError(
        "Cet organisateur possède un historique de matchs. Sa suppression est impossible afin de conserver les données.",
        409
      );
    }

    const { error } = await supabase.auth.admin.deleteUser(id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE organizers:", error);
    return jsonError("Impossible de supprimer cet organisateur.", 500);
  }
}
