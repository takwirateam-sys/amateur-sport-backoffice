
"use client";

import { Pencil, Trash2, MapPin, ChevronRight } from "lucide-react";
import type { Stadium } from "../types/stadium.types";

type Props = {
  stadiums: Stadium[];
  onEdit: (stadium: Stadium) => void;
  onDelete: (stadium: Stadium) => void;
  onManagePitches: (stadium: Stadium) => void;
};

export default function StadiumList({
  stadiums,
  onEdit,
  onDelete,
  onManagePitches,
}: Props) {
  if (stadiums.length === 0) {
    return (
      <div className="p-12 text-center">
        <MapPin size={32} className="mx-auto mb-3 text-[#19A66A]" />
        <p className="font-bold text-[#123D32]">Aucun stade trouvé</p>
        <p className="mt-1 text-sm text-[#5C6E65]">
          Ajoutez un stade pour commencer.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left text-sm">
        <thead className="bg-[#F9FAF8] text-[11px] uppercase tracking-wider text-[#5C6E65]">
          <tr>
            <th className="px-5 py-4 font-bold">Stade</th>
            <th className="px-5 py-4 font-bold">Ville</th>
            <th className="px-5 py-4 font-bold">Terrains</th>
            <th className="px-5 py-4 text-right font-bold">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-[#ECEFEA]">
          {stadiums.map((stadium) => (
            <tr
              key={stadium.id}
              className="transition hover:bg-[#F9FAF8]"
            >
              <td className="px-5 py-4">
                <p className="font-bold text-[#123D32]">{stadium.name_fr}</p>
                <p className="mt-1 text-xs text-[#5C6E65]" dir="rtl">
                  {stadium.name_ar || "—"}
                </p>
              </td>

              <td className="px-5 py-4">
                <p className="font-medium text-[#1A2E26]">
                  {stadium.city_fr || "—"}
                </p>
                <p className="mt-1 text-xs text-[#5C6E65]" dir="rtl">
                  {stadium.city_ar || "—"}
                </p>
              </td>

              <td className="px-5 py-4">
                <button
                  onClick={() => onManagePitches(stadium)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E8F5E9] px-3 py-1.5 text-xs font-bold text-[#123D32] transition hover:bg-[#D5EFDC]"
                >
                  <MapPin size={13} />
                  {stadium.pitches_count} terrain(s)
                  <ChevronRight size={13} />
                </button>
              </td>

              <td className="px-5 py-4">
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => onEdit(stadium)}
                    title="Modifier le stade"
                    className="rounded-xl border border-[#E2E8E0] p-2 text-[#5C6E65] hover:bg-[#E8F5E9] hover:text-[#123D32]"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => onDelete(stadium)}
                    title="Supprimer le stade"
                    className="rounded-xl border border-red-100 p-2 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
