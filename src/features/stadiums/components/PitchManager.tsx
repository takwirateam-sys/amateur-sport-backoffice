
"use client";

import { useState } from "react";
import {
  Plus,
  X,
  MapPin,
} from "lucide-react";

import { usePitches } from "../hooks/usePitches";
import PitchForm from "./PitchForm";
import PitchList from "./PitchList";

import type { Pitch, PitchInput } from "../types/pitch.types";
import type { Stadium } from "../types/stadium.types";

type Props = {
  stadium: Stadium;
  onClose: () => void;
  onChanged: () => void;
};

export default function PitchManager({
  stadium,
  onClose,
  onChanged,
}: Props) {
  const {
    pitches,
    loading,
    saving,
    error,
    setError,
    save,
    remove,
  } = usePitches(stadium.id);

  const [editing, setEditing] = useState<Pitch | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  function openCreate() {
    setEditing(null);
    setError("");
    setFormOpen(true);
  }

  function openEdit(pitch: Pitch) {
    setEditing(pitch);
    setError("");
    setFormOpen(true);
  }

  async function handleSave(input: PitchInput, id?: string) {
    await save(input, id);

    setFormOpen(false);
    setEditing(null);
    onChanged();
  }

  async function handleDelete(pitch: Pitch) {
    if (!window.confirm(`Supprimer le terrain "${pitch.name_fr}" ?`)) {
      return;
    }

    try {
      setError("");
      await remove(pitch.id);
      onChanged();
    } catch {
      // L'erreur est déjà gérée par usePitches.
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#0F1E19]/60 p-4 backdrop-blur-sm">
      <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E2E8E0] bg-white shadow-2xl shadow-[#123D32]/20">

        {/* Header */}
        <div className="flex items-center justify-between bg-[#123D32] px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
              <MapPin className="text-[#2BE898]" size={22} />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-bold">
                Gestion des terrains
              </h2>
              <p className="mt-0.5 break-words text-xs text-white/60">
                {stadium.name_fr}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-xl p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <X size={21} />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-5 p-6">

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold text-[#0F1E19]">
                Terrains du stade
              </p>
              <p className="mt-1 text-xs text-[#5C6E65]">
                {pitches.length} terrain(s) enregistré(s)
              </p>
            </div>

            <button
              onClick={openCreate}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123D32] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D5244]"
            >
              <Plus size={17} />
              Ajouter un terrain
            </button>
          </div>

          {error && !formOpen && (
            <p className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Form */}
          {formOpen && (
            <PitchForm
              key={editing?.id ?? "new-pitch"}
              pitch={editing}
              venueId={stadium.id}
              saving={saving}
              onCancel={() => {
                setFormOpen(false);
                setEditing(null);
                setError("");
              }}
              onSubmit={handleSave}
            />
          )}

          {/* List */}
          <PitchList
            pitches={pitches}
            loading={loading}
            onEdit={openEdit}
            onDelete={(pitch) => void handleDelete(pitch)}
          />
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#E2E8E0] bg-[#F9FAF8] px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-[#E2E8E0] bg-white px-5 py-2.5 text-sm font-semibold text-[#123D32] hover:bg-[#E8F5E9]"
          >
            Terminer^
          </button>
        </div>
      </div>
    </div>
  );
}
