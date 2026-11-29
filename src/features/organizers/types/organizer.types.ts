
export type Organizer = {
  id: string;
  full_name: string | null;
  phone: string;
  created_at: string | null;
};

export type OrganizerInput = {
  full_name: string;
  phone: string;
};
