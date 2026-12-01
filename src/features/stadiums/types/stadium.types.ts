export type Stadium = {
  id: string;
  name_fr: string;
  name_ar: string | null;
  address_fr: string | null;
  address_ar: string | null;
  city_fr: string | null;
  city_ar: string | null;
  governorate_code: string | null;
  delegation_code: string | null;
  created_at: string | null;
  updated_at: string | null;
  pitches_count: number;
};

export type StadiumInput = {
  name_fr: string;
  name_ar: string;
  governorate_code: string;
  delegation_code: string;
  address_fr: string;
  address_ar: string;
};