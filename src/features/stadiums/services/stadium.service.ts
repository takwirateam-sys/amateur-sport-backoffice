
import { createClient } from "@/lib/supabase/client";
import type { Stadium, StadiumInput } from "../types/stadium.types";

export async function getStadiums(): Promise<Stadium[]> {
  const supabase = createClient();

  const { data: stadiums, error } = await supabase
    .from("venues")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  const { data: pitches, error: pitchesError } = await supabase
    .from("pitches")
    .select("venue_id");

  if (pitchesError) throw pitchesError;

  return (stadiums ?? []).map((stadium) => ({
    ...stadium,
    pitches_count: (pitches ?? []).filter(
      (pitch) => pitch.venue_id === stadium.id
    ).length,
  })) as Stadium[];
}

export async function createStadium(input: StadiumInput): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase.from("venues").update({ ...input, updated_at: new Date().toISOString() })

  if (error) throw error;
}

export async function updateStadium(
  id: string,
  input: StadiumInput
): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase
    .from("venues")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export async function deleteStadium(id: string): Promise<void> {
  const supabase = createClient();

  const { count, error: checkError } = await supabase
    .from("pitches")
    .select("id", { count: "exact", head: true })
    .eq("venue_id", id);

  if (checkError) throw checkError;

  if ((count ?? 0) > 0) {
    throw new Error(
      "Ce stade contient encore des terrains. Supprimez-les d'abord."
    );
  }

  const { error } = await supabase.from("venues").delete().eq("id", id);

  if (error) {
  if (error.code === "23503") {
    throw new Error(
      "Impossible de supprimer ce stade : il contient encore des terrains."
    );
  }

  throw error;
}
}
