
import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { authorizeAdmin } from "@/lib/auth/authorize-admin";
export async function getDashboardData() {

   const user = await authorizeAdmin();

  if (!user) {
    throw new Error("Accès administrateur non autorisé.");
  }

  const supabase = createAdminClient();

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    playersResult,
    organizersResult,
    matchesResult,
    publishedResult,
    completedResult,
    venuesResult,
    pitchesResult,
    recentResult,
    activityResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("is_player", true),

    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("is_organizer", true),

    supabase
      .from("matches")
      .select("id", { count: "exact", head: true }),

    supabase
      .from("matches")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),

    supabase
      .from("matches")
      .select("id", { count: "exact", head: true })
      .eq("status", "completed"),

    supabase
      .from("venues")
      .select("id", { count: "exact", head: true }),

    supabase
      .from("pitches")
      .select("id", { count: "exact", head: true }),

    supabase
      .from("matches")
      .select("id, title_fr, starts_at, status, format")
      .order("created_at", { ascending: false })
      .limit(6),

    supabase
      .from("matches")
      .select("created_at")
      .gte("created_at", sixMonthsAgo.toISOString()),
  ]);

  const results = [
    playersResult,
    organizersResult,
    matchesResult,
    publishedResult,
    completedResult,
    venuesResult,
    pitchesResult,
    recentResult,
    activityResult,
  ];

  const failedResult = results.find((result) => result.error);

  if (failedResult?.error) {
    throw new Error(
      `Erreur de chargement du Dashboard : ${failedResult.error.message}`
    );
  }

  return {
    sixMonthsAgo,
    players: playersResult.count ?? 0,
    organizers: organizersResult.count ?? 0,
    matches: matchesResult.count ?? 0,
    published: publishedResult.count ?? 0,
    completed: completedResult.count ?? 0,
    venues: venuesResult.count ?? 0,
    pitches: pitchesResult.count ?? 0,
    recentMatches: recentResult.data ?? [],
    activityData: activityResult.data ?? [],
  };
}
