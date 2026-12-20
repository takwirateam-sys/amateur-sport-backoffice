
export type MatchStatus = "draft" | "published" | "cancelled" | "completed";
export type MatchFormat = "5v5" | "6v6" | "7v7" | "8v8";
export type PaymentMethod = "on_site" | "online";

export type Match = {
  id: string;
  created_by: string;
  organizer_id: string | null;
  pitch_id: string;
  title_fr: string;
  title_ar: string | null;
  starts_at: string;
  ends_at: string;
  format: MatchFormat;
  capacity: number;
  waitlist_capacity: number;
  price_millimes: number;
  payment_method: PaymentMethod;
  status: MatchStatus;
  created_at: string | null;
  updated_at: string | null;
  pitch_name: string;
  stadium_name: string;
  organizer_name: string | null;
  google_maps_url: string | null;
};

export type MatchInput = {
  title_fr: string;
  title_ar: string;
  starts_at: string;
  ends_at: string;
  format: MatchFormat;
  capacity: number;
  waitlist_capacity: number;
  price_millimes: number;
  payment_method: PaymentMethod;
  status: MatchStatus;
  organizer_id: string;
  pitch_id: string;
  google_maps_url: string | null;
};

export type MatchOption = {
  id: string;
  name_fr: string;
  venue_id?: string;
};

export type OrganizerOption = {
  id: string;
  full_name: string;
  phone?: string;
};
