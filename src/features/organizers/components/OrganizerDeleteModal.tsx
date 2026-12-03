
import { Trash2, Loader2 } from "lucide-react";
import type { Organizer } from "../types/organizer.types";

type Props = {
  organizer: Organizer;
  saving: boolean;
  error: string;
  onClose: () => void;
  onConfirm: () => void;
};

export default function OrganizerDeleteModal({
  organizer,
  saving,
  error,
  onClose,
  onConfirm,
}: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E19]/50 p-4 backdrop-blur-sm">
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <Trash2 size={23} />
        </div>

        <h2 className="text-xl font-bold text-[#123D32]">
          Supprimer ce responsable ?
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#6B7B72]">
          Le compte de{" "}
          <strong className="text-[#123D32]">
            {organizer.full_name || "Sans nom"}
          </strong>{" "}
          sera supprimé définitivement. Cette action est irréversible.
        </p>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            disabled={saving}
            onClick={onClose}
            className="rounded-xl border border-[#E2E8E0] px-5 py-3 text-sm font-semibold text-[#52645A] hover:bg-[#F9FAF8]"
          >
            Annuler
          </button>

          <button
            disabled={saving}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D93650] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C52C45] disabled:opacity-60"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            Supprimer définitivement
          </button>
        </div>
      </div>
    </div>
  );
}
