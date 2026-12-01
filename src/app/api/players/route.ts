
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
      .select(
        "id, full_name, avatar_path, position, skill_level, matches_played, total_goals, is_active, created_at"
      )
      .eq("is_player", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const players = await Promise.all(
      (profiles ?? []).map(async (profile) => {
        const { data } = await supabase.auth.admin.getUserById(profile.id);

        return {
          ...profile,
          phone: data.user?.phone ?? "",
        };
      })
    );

    return NextResponse.json({ players });
  } catch (error) {
    console.error("GET players:", error);
    return jsonError("Impossible de charger les joueurs.", 500);
  }
}


export async function PATCH(request: Request) {
  try {
    if (!(await authorizeAdmin())) {
      return jsonError("Accès non autorisé.", 401);
    }

    const body = await request.json();
    const id = String(body.id ?? "").trim();

    if (!id) return jsonError("Identifiant manquant.");

    const supabase = createAdminClient();

    const { data: player, error: findError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", id)
      .eq("is_player", true)
      .maybeSingle();

    if (findError) throw findError;
    if (!player) return jsonError("Joueur introuvable.", 404);

    const updates: Record<string, unknown> = {};

    if (body.full_name !== undefined) {
      if (typeof body.full_name !== "string") {
        return jsonError("Nom invalide.");
      }

      const fullName = body.full_name.trim();

      if (fullName.length < 2) {
        return jsonError("Le nom doit contenir au moins 2 caractères.");
      }

      updates.full_name = fullName;
    }

    const allowedPositions = [
      "goalkeeper",
      "defender",
      "midfielder",
      "forward",
    ];

    if (body.position !== undefined) {
      if (
        body.position !== null &&
        body.position !== "" &&
        (typeof body.position !== "string" ||
          !allowedPositions.includes(body.position))
      ) {
        return jsonError("Poste invalide.");
      }

      updates.position = body.position || null;
    }

    const allowedSkillLevels = [
      "beginner",
      "intermediate",
      "advanced",
      "expert",
    ];

    if (body.skill_level !== undefined) {
      if (
        body.skill_level !== null &&
        body.skill_level !== "" &&
        (typeof body.skill_level !== "string" ||
          !allowedSkillLevels.includes(body.skill_level))
      ) {
        return jsonError("Niveau invalide.");
      }

      updates.skill_level = body.skill_level || null;
    }

    if (typeof body.is_active === "boolean") {
      updates.is_active = body.is_active;
    }

    if (Object.keys(updates).length === 0) {
      return jsonError("Aucune modification fournie.");
    }

    const { error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH players:", error);
    return jsonError("Impossible de modifier ce joueur.", 500);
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

    const { data: player, error: findError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", id)
      .eq("is_player", true)
      .maybeSingle();

    if (findError) throw findError;
    if (!player) return jsonError("Joueur introuvable.", 404);

    const [goals, reservations, createdMatches, organizedMatches] =
      await Promise.all([
        supabase.from("match_goals").select("id", { count: "exact", head: true }).eq("player_id", id),
        supabase.from("reservations").select("id", { count: "exact", head: true }).eq("player_id", id),
        supabase.from("matches").select("id", { count: "exact", head: true }).eq("created_by", id),
        supabase.from("matches").select("id", { count: "exact", head: true }).eq("organizer_id", id),
      ]);

    const dependencyError =
      goals.error ||
      reservations.error ||
      createdMatches.error ||
      organizedMatches.error;

    if (dependencyError) throw dependencyError;

    const hasHistory =
      (goals.count ?? 0) > 0 ||
      (reservations.count ?? 0) > 0 ||
      (createdMatches.count ?? 0) > 0 ||
      (organizedMatches.count ?? 0) > 0;

    if (hasHistory) {
      return jsonError(
        "Ce joueur possède un historique. Désactivez son compte pour conserver ses données.",
        409
      );
    }

    const { error } = await supabase.auth.admin.deleteUser(id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE players:", error);
    return jsonError("Impossible de supprimer ce joueur.", 500);
  }
}
