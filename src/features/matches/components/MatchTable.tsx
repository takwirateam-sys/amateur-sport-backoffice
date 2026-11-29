
"use client";

import {
  Clock3,
  MapPin,
  Users,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";
import type { Match } from "../types/match.types";

type Props = {
  matches: Match[];
  loading: boolean;
  deleting: string | null;
  onEdit: (match: Match) => void;
  onDelete: (match: Match) => void;
};

const statusLabels = {
  draft: "Brouillon",
  published: "Publié",
  cancelled: "Annulé",
  completed: "Terminé",
};

const statusStyles = {
  draft: "bg-amber-50 text-amber-700",
  published: "bg-[#E8F5E9] text-[#16834F]",
  cancelled: "bg-red-50 text-red-700",
  completed: "bg-blue-50 text-blue-700",
};

function formatPrice(millimes: number) {
  return `${(millimes / 1000).toFixed(3)} TND`;
}

export default function MatchTable({
  matches,
  loading,
  deleting,
  onEdit,
  onDelete,
}: Props) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 p-16 text-sm text-[#6B7280]">
        <Loader2 className="animate-spin" size={20} />
        Chargement des matchs...
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="p-16 text-center">
        <h3 className="font-semibold text-[#123D32]">
          Aucun match trouvé
        </h3>
        <p className="mt-1 text-sm text-[#6B7280]">
          Crée ton premier match ou modifie ta recherche.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-[#F9FAF8] text-xs uppercase tracking-wide text-[#6B7280]">
          <tr>
            <th className="px-5 py-4 font-semibold">Match</th>
            <th className="px-5 py-4 font-semibold">Date & lieu</th>
            <th className="px-5 py-4 font-semibold">Responsable</th>
            <th className="px-5 py-4 font-semibold">Capacité</th>
            <th className="px-5 py-4 font-semibold">Statut</th>
            <th className="px-5 py-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-[#ECEFEA]">
          {matches.map((match) => (
            <tr key={match.id} className="transition hover:bg-[#FAFCFA]">
              <td className="px-5 py-4">
                <p className="font-semibold text-[#123D32]">
                  {match.title_fr}
                </p>
                <span className="mt-1 inline-block rounded-md bg-[#E8F5E9] px-2 py-1 text-xs font-semibold text-[#123D32]">
                  {match.format}
                </span>
              </td>

              <td className="px-5 py-4">
                <p className="font-medium text-[#1A2E26]">
                  {new Date(match.starts_at).toLocaleDateString("fr-FR")}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-[#6B7280]">
                  <Clock3 size={13} />
                  {new Date(match.starts_at).toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-[#6B7280]">
                  <MapPin size={13} />
                  {match.stadium_name} · {match.pitch_name}
                </p>
              </td>

              <td className="px-5 py-4 text-[#52645B]">
                {match.organizer_name ?? "Non attribué"}
              </td>

              <td className="px-5 py-4">
                <span className="flex items-center gap-1.5 font-semibold text-[#123D32]">
                  <Users size={15} />
                  {match.capacity}
                </span>
                <p className="mt-1 text-xs text-[#6B7280]">
                  {formatPrice(match.price_millimes)}
                </p>
              </td>

              <td className="px-5 py-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    statusStyles[match.status]
                  }`}
                >
                  {statusLabels[match.status]}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => onEdit(match)}
                    title="Modifier"
                    className="rounded-lg border border-[#E2E8E0] p-2 text-[#123D32] transition hover:bg-[#E8F5E9]"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => onDelete(match)}
                    disabled={deleting === match.id}
                    title="Supprimer"
                    className="rounded-lg border border-red-100 p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    {deleting === match.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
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
