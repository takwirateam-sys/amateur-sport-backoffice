
import { createClient } from "@/lib/supabase/client";
import type { Pitch, PitchInput } from "../types/pitch.types";

export async function getPitches(venueId: string): Promise<Pitch[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("pitches")
    .select("id, venue_id, name_fr, name_ar, is_homologated, created_at, updated_at")
    .eq("venue_id", venueId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as Pitch[];
}

export async function createPitch(input: PitchInput): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase.from("pitches").insert(input);

  if (error) throw error;
}

export async function updatePitch(
  id: string,
  input: PitchInput
): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase
    .from("pitches")
    .update({
      name_fr: input.name_fr,
      name_ar: input.name_ar,
      is_homologated: input.is_homologated,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw error;
}


export async function deletePitch(id: string): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase
    .from("pitches")
    .delete()
    .eq("id", id);

  if (error) {
    if (error.code === "23503") {
      throw new Error(
        "Impossible de supprimer ce terrain : il est associé à un ou plusieurs matchs."
      );
    }

    throw error;
  }
}
