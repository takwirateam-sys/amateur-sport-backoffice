
import {
  Search,
  RefreshCw,
  Loader2,
  Users,
  Phone,
  Pencil,
  Trash2,
} from "lucide-react";

import type { Organizer } from "../types/organizer.types";

type Props = {
  organizers: Organizer[];
  loading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  onEdit: (organizer: Organizer) => void;
  onDelete: (organizer: Organizer) => void;
};

const inputClass =
  "w-full rounded-xl border border-[#E2E8E0] bg-white px-4 py-3 text-sm text-[#0F1E19] outline-none transition placeholder:text-[#9AA79F] focus:border-[#19A66A] focus:ring-4 focus:ring-[#19A66A]/10";

export default function OrganizerTable({
  organizers,
  loading,
  search,
  onSearchChange,
  onRefresh,
  onEdit,
  onDelete,
}: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E2E8E0] bg-white shadow-[0_4px_20px_rgba(18,61,50,0.04)]">
      <div className="flex flex-col justify-between gap-4 border-b border-[#ECEFEA] p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-bold text-[#123D32]">
            Liste des responsables
          </h2>
          <p className="mt-1 text-xs text-[#8A9890]">
            Consultez et gérez les comptes organisateurs.
          </p>
        </div>

        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1 sm:w-72">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91A098]"
            />
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Rechercher..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <button
            onClick={onRefresh}
            disabled={loading}
            title="Actualiser"
            className="rounded-xl border border-[#E2E8E0] px-3 text-[#123D32] transition hover:bg-[#F1F7F2] disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left">
          <thead className="bg-[#F9FAF8]">
            <tr className="text-xs font-semibold uppercase tracking-wider text-[#819087]">
              <th className="px-6 py-4">Responsable</th>
              <th className="px-6 py-4">Téléphone</th>
              <th className="px-6 py-4">Date de création</th>
              <th className="px-6 py-4">Statut</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#ECEFEA]">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center">
                  <Loader2
                    size={25}
                    className="mx-auto animate-spin text-[#19A66A]"
                  />
                  <p className="mt-3 text-sm text-[#819087]">
                    Chargement des responsables...
                  </p>
                </td>
              </tr>
            ) : organizers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#19A66A]">
                    <Users size={22} />
                  </div>
                  <p className="mt-3 font-semibold text-[#123D32]">
                    Aucun responsable trouvé
                  </p>
                  <p className="mt-1 text-sm text-[#819087]">
                    {search
                      ? "Essayez une autre recherche."
                      : "Commencez par ajouter votre premier responsable."}
                  </p>
                </td>
              </tr>
            ) : (
              organizers.map((organizer) => (
                <tr
                  key={organizer.id}
                  className="transition hover:bg-[#FAFCFA]"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F5E9] font-bold text-[#123D32]">
                        {(organizer.full_name || "?")
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-[#123D32]">
                          {organizer.full_name || "Sans nom"}
                        </p>
                        <p className="mt-0.5 text-xs text-[#9AA79F]">
                          ID : {organizer.id.slice(0, 8)}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-[#52645A]">
                      <Phone size={15} className="text-[#19A66A]" />
                      {organizer.phone || "Non renseigné"}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-[#6B7B72]">
                    {organizer.created_at
                      ? new Date(organizer.created_at).toLocaleDateString("fr-FR")
                      : "—"}
                  </td>

                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5E9] px-3 py-1.5 text-xs font-semibold text-[#168451]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#19A66A]" />
                      Organisateur
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => onEdit(organizer)}
                        title="Modifier"
                        className="rounded-lg border border-[#E2E8E0] p-2.5 text-[#52645A] transition hover:border-[#19A66A] hover:bg-[#E8F5E9] hover:text-[#123D32]"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => onDelete(organizer)}
                        title="Supprimer"
                        className="rounded-lg border border-[#F3D9DE] p-2.5 text-[#D14B62] transition hover:bg-[#FFF1F2]"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-[#ECEFEA] px-6 py-4 text-xs text-[#8A9890]">
        {organizers.length} responsable(s) affiché(s)
      </div>
    </section>
  );
}
