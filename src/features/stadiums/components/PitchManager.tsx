
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  MapPin,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  createPitch,
  deletePitch,
  getPitches,
  updatePitch,
} from "../services/pitch.service";
import type { Pitch, PitchInput } from "../types/pitch.types";
import type { Stadium } from "../types/stadium.types";

type Props = {
  stadium: Stadium;
  onClose: () => void;
  onChanged: () => void;
};

const emptyForm = {
  name_fr: "",
  name_ar: "",
  is_homologated: false,
};

export default function PitchManager({
  stadium,
  onClose,
  onChanged,
}: Props) {
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Pitch | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setError("");
      const data = await getPitches(stadium.id);
      setPitches(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de chargement.");
    } finally {
      setLoading(false);
    }
  }, [stadium.id]);

useEffect(() => {
  let cancelled = false;

  async function load() {
    try {
      const data = await getPitches(stadium.id);
      if (!cancelled) {
        setPitches(data);
        setError("");
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error ? err.message : "Erreur de chargement."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  void load();

  return () => {
    cancelled = true;
  };
}, [stadium.id]);

  function openCreate() {
    setEditing(null);
    setForm({ ...emptyForm });
    setError("");
    setFormOpen(true);
  }

  function openEdit(pitch: Pitch) {
    setEditing(pitch);
    setForm({
      name_fr: pitch.name_fr,
      name_ar: pitch.name_ar ?? "",
      is_homologated: pitch.is_homologated,
    });
    setError("");
    setFormOpen(true);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (form.name_fr.trim().length < 2 || form.name_ar.trim().length < 2) {
      setError("Les noms français et arabe sont obligatoires.");
      return;
    }

    const input: PitchInput = {
      venue_id: stadium.id,
      name_fr: form.name_fr.trim(),
      name_ar: form.name_ar.trim(),
      is_homologated: form.is_homologated,
    };

    try {
      setSaving(true);
      setError("");

      if (editing) {
        await updatePitch(editing.id, input);
      } else {
        await createPitch(input);
      }

      setFormOpen(false);
      setEditing(null);
      setForm({ ...emptyForm });
      await refresh();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(pitch: Pitch) {
    if (!window.confirm(`Supprimer le terrain "${pitch.name_fr}" ?`)) return;

    try {
      setError("");
      await deletePitch(pitch.id);
      await refresh();
      onChanged();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Suppression impossible. Vérifiez si un match utilise ce terrain."
      );
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#0F1E19]/60 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E2E8E0] bg-white shadow-2xl shadow-[#123D32]/20">
        <div className="flex items-center justify-between bg-[#123D32] px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
              <MapPin className="text-[#2BE898]" size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold">Gestion des terrains</h2>
              <p className="mt-0.5 text-xs text-white/60">{stadium.name_fr}</p>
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

          {error && (
            <p className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {formOpen && (
            <form
              onSubmit={handleSave}
              className="space-y-4 rounded-2xl border border-[#DCEBE0] bg-[#F9FAF8] p-5"
            >
              <h3 className="text-sm font-bold text-[#123D32]">
                {editing ? "Modifier le terrain" : "Nouveau terrain"}
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5C6E65]">
                    Nom du terrain (FR)
                  </label>
                  <input
                    required
                    minLength={2}
                    value={form.name_fr}
                    onChange={(e) =>
                      setForm((current) => ({ ...current, name_fr: e.target.value }))
                    }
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
                    value={form.name_ar}
                    onChange={(e) =>
                      setForm((current) => ({ ...current, name_ar: e.target.value }))
                    }
                    placeholder="اسم الملعب"
                    className="w-full rounded-xl border border-[#E2E8E0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#19A66A] focus:ring-2 focus:ring-[#19A66A]/10"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E2E8E0] bg-white p-3">
                <input
                  type="checkbox"
                  checked={form.is_homologated}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      is_homologated: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#19A66A]"
                />
                <span className="text-sm font-medium text-[#1A2E26]">
                  Terrain homologué
                </span>
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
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
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#5C6E65]">
              <Loader2 size={18} className="animate-spin" />
              Chargement des terrains...
            </div>
          ) : pitches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D6E2D8] bg-[#F9FAF8] px-6 py-10 text-center">
              <MapPin className="mx-auto mb-3 text-[#19A66A]" size={30} />
              <p className="text-sm font-bold text-[#123D32]">
                Aucun terrain pour le moment
              </p>
              <p className="mt-1 text-xs text-[#5C6E65]">
                Ajoutez le premier terrain de ce stade.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pitches.map((pitch) => (
                <div
                  key={pitch.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E8E0] bg-white p-4 transition hover:border-[#B8D7C2] hover:shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5E9] text-[#19A66A]">
                      <MapPin size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F1E19]">
                        {pitch.name_fr}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5C6E65]" dir="rtl">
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
                      onClick={() => openEdit(pitch)}
                      title="Modifier"
                      className="rounded-xl border border-[#E2E8E0] p-2.5 text-[#5C6E65] hover:bg-[#E8F5E9] hover:text-[#123D32]"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => void handleDelete(pitch)}
                      title="Supprimer"
                      className="rounded-xl border border-red-100 p-2.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-[#E2E8E0] bg-[#F9FAF8] px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-[#E2E8E0] bg-white px-5 py-2.5 text-sm font-semibold text-[#123D32] hover:bg-[#E8F5E9]"
          >
            Terminer
          </button>
        </div>
      </div>
    </div>
  );
}
