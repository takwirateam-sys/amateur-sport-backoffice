import { createClient } from "@/lib/supabase/client";
import type {
  Match,
  MatchInput,
} from "../types/match.types";

export async function getMatchOptions() {
  const supabase = createClient();

  const [venuesResult, pitchesResult, organizersResult] =
    await Promise.all([
      supabase.from("venues").select("id, name_fr").order("name_fr"),
      supabase
        .from("pitches")
        .select("id, name_fr, venue_id")
        .order("name_fr"),
      fetch("/api/organizers", { cache: "no-store" }),
    ]);

  if (venuesResult.error) throw venuesResult.error;
  if (pitchesResult.error) throw pitchesResult.error;
  if (!organizersResult.ok) {
    throw new Error("Impossible de charger les responsables.");
  }

  const response = await organizersResult.json();

  const organizers = Array.isArray(response)
    ? response
    : Array.isArray(response.organizers)
      ? response.organizers
      : Array.isArray(response.data)
        ? response.data
        : [];

  return {
    venues: venuesResult.data ?? [],
    pitches: pitchesResult.data ?? [],
    organizers,
  };
}

export async function getMatches(): Promise<Match[]> {
  const supabase = createClient();

  const { data: matches, error } = await supabase
    .from("matches")
    .select("*")
    .order("starts_at", { ascending: false });

  if (error) throw error;
  if (!matches?.length) return [];

  const pitchIds = [...new Set(matches.map((m) => m.pitch_id))];
  const organizerIds = [
    ...new Set(
      matches
        .map((m) => m.organizer_id)
        .filter((id): id is string => Boolean(id))
    ),
  ];

  const [pitchesResult, organizersResult] = await Promise.all([
    supabase
      .from("pitches")
      .select("id, name_fr, venue_id")
      .in("id", pitchIds),
    organizerIds.length
      ? supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", organizerIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (pitchesResult.error) throw pitchesResult.error;
  if (organizersResult.error) throw organizersResult.error;

  const venueIds = [
    ...new Set(
      (pitchesResult.data ?? []).map((p) => p.venue_id)
    ),
  ];

  const { data: venues, error: venuesError } = venueIds.length
    ? await supabase
        .from("venues")
        .select("id, name_fr")
        .in("id", venueIds)
    : { data: [], error: null };

  if (venuesError) throw venuesError;

  const pitchMap = new Map(
    (pitchesResult.data ?? []).map((p) => [p.id, p])
  );
  const venueMap = new Map(
    (venues ?? []).map((v) => [v.id, v.name_fr])
  );
  const organizerMap = new Map(
    (organizersResult.data ?? []).map((o) => [o.id, o.full_name])
  );

  return matches.map((match) => {
    const pitch = pitchMap.get(match.pitch_id);

    return {
      ...match,
      pitch_name: pitch?.name_fr ?? "Terrain inconnu",
      stadium_name: pitch
        ? venueMap.get(pitch.venue_id) ?? "Stade inconnu"
        : "Stade inconnu",
      organizer_name: match.organizer_id
        ? organizerMap.get(match.organizer_id) ?? "Responsable inconnu"
        : null,
    };
  }) as Match[];
}

export async function createMatch(input: MatchInput) {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Session administrateur expirée. Reconnecte-toi.");
  }

  const { error } = await supabase.from("matches").insert({
    ...input,
    title_ar: input.title_ar || null,
    organizer_id: input.organizer_id || null,
    created_by: user.id,
  });

  if (error) throw error;
}

export async function updateMatch(id: string, input: MatchInput) {
  const supabase = createClient();

  const { error } = await supabase
    .from("matches")
    .update({
      ...input,
      title_ar: input.title_ar || null,
      organizer_id: input.organizer_id || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw error;
}

export async function deleteMatch(id: string) {
  const supabase = createClient();

  const { error } = await supabase
    .from("matches")
    .delete()
    .eq("id", id);

  if (error) throw error;
}