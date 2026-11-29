
export type Pitch = {
  id: string;
  venue_id: string;
  name_fr: string;
  name_ar: string | null;
  is_homologated: boolean;
  created_at: string | null;
  updated_at: string | null;
};

export type PitchInput = {
  venue_id: string;
  name_fr: string;
  name_ar: string;
  is_homologated: boolean;
};
