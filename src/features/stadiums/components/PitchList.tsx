
"use client";

import {
  MapPin,
  CheckCircle2,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";
import type { Pitch } from "../types/pitch.types";

type Props = {
  pitches: Pitch[];
  loading: boolean;
  onEdit: (pitch: Pitch) => void;
  onDelete: (pitch: Pitch) => void;
};

export default function PitchList({
  pitches,
  loading,
  onEdit,
  onDelete,
}: Props) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#5C6E65]">
        <Loader2 size={18} className="animate-spin" />
        Chargement des terrains...
      </div>
    );
  }

  if (pitches.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D6E2D8] bg-[#F9FAF8] px-6 py-10 text-center">
        <MapPin className="mx-auto mb-3 text-[#19A66A]" size={30} />
        <p className="text-sm font-bold text-[#123D32]">
          Aucun terrain pour le moment
        </p>
        <p className="mt-1 text-xs text-[#5C6E65]">
          Ajoutez le premier terrain de ce stade.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {pitches.map((pitch) => (
        <div
          key={pitch.id}
          className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E8E0] bg-white p-4 transition hover:border-[#B8D7C2] hover:shadow-sm sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F5E9] text-[#19A66A]">
              <MapPin size={19} />
            </div>

            <div className="min-w-0">
              <p className="break-words text-sm font-bold text-[#0F1E19]">
                {pitch.name_fr}
              </p>

              <p className="mt-0.5 break-words text-xs text-[#5C6E65]" dir="rtl">
                {pitch.name_ar || "—"}
              </p>

              {pitch.is_homologated && (
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#19A66A]">
                  <CheckCircle2 size={12} />
                  Homologué
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => onEdit(pitch)}
              title="Modifier"
              aria-label={`Modifier ${pitch.name_fr}`}
              className="rounded-xl border border-[#E2E8E0] p-2.5 text-[#5C6E65] hover:bg-[#E8F5E9] hover:text-[#123D32]"
            >
              <Pencil size={16} />
            </button>

            <button
              onClick={() => onDelete(pitch)}
              title="Supprimer"
              aria-label={`Supprimer ${pitch.name_fr}`}
              className="rounded-xl border border-red-100 p-2.5 text-red-500 hover:bg-red-50"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
