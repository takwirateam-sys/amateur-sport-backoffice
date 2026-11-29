
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import type { Pitch, PitchInput } from "../types/pitch.types";

type Props = {
  pitch?: Pitch | null;
  venueId: string;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (input: PitchInput, id?: string) => Promise<void>;
};

export default function PitchForm({
  pitch,
  venueId,
  saving,
  onCancel,
  onSubmit,
}: Props) {
  const [nameFr, setNameFr] = useState(pitch?.name_fr ?? "");
  const [nameAr, setNameAr] = useState(pitch?.name_ar ?? "");
  const [homologated, setHomologated] = useState(
    pitch?.is_homologated ?? false
  );
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (nameFr.trim().length < 2 || nameAr.trim().length < 2) {
      setError("Les noms français et arabe sont obligatoires.");
      return;
    }

    setError("");

    const input: PitchInput = {
      venue_id: venueId,
      name_fr: nameFr.trim(),
      name_ar: nameAr.trim(),
      is_homologated: homologated,
    };

    try {
      await onSubmit(input, pitch?.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Enregistrement impossible."
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#DCEBE0] bg-[#F9FAF8] p-5"
    >
      <h3 className="text-sm font-bold text-[#123D32]">
        {pitch ? "Modifier le terrain" : "Nouveau terrain"}
      </h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#5C6E65]">
            Nom du terrain (FR)
          </label>
          <input
            required
            minLength={2}
            value={nameFr}
            onChange={(e) => setNameFr(e.target.value)}
            placeholder="Ex : Terrain 1"
            className="w-full rounded-xl border border-[#E2E8E0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#19A66A] focus:ring-2 focus:ring-[#19A66A]/10"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#5C6E65]">
            اسم الملعب (AR)
          </label>
          <input
            required
            minLength={2}
            dir="rtl"
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            placeholder="اسم الملعب"
            className="w-full rounded-xl border border-[#E2E8E0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#19A66A] focus:ring-2 focus:ring-[#19A66A]/10"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E2E8E0] bg-white p-3">
        <input
          type="checkbox"
          checked={homologated}
          onChange={(e) => setHomologated(e.target.checked)}
          className="h-4 w-4 accent-[#19A66A]"
        />
        <span className="text-sm font-medium text-[#1A2E26]">
          Terrain homologué
        </span>
      </label>

      {error && (
        <p className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-[#E2E8E0] px-4 py-2 text-sm font-semibold text-[#5C6E65] hover:bg-white"
        >
          Annuler
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#123D32] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1D5244] disabled:opacity-50"
        >
          {saving && <Loader2 size={15} className="animate-spin" />}
          Enregistrer
        </button>
      </div>
    </form>
  );
}
