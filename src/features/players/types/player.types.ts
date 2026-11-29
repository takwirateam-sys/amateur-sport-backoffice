
export type Player = {
  id: string;
  full_name: string | null;
  avatar_path: string | null;
  position: string | null;
  skill_level: string | null;
  matches_played: number;
  total_goals: number;
  is_active: boolean;
  created_at: string | null;
  phone: string;
};

export type PlayerInput = {
  full_name: string;
  position: string;
  skill_level: string;
};

