
"use client";

import { useMemo, useState } from "react";
import { Building2, MapPin, Plus, Search } from "lucide-react";
import { useStadiums } from "../hooks/useStadiums";
import StadiumForm from "./StadiumForm";
import StadiumList from "./StadiumList";
import PitchManager from "./PitchManager";
import type { Stadium, StadiumInput } from "../types/stadium.types";

export default function StadiumManagement() {
  const { stadiums, loading, error, save, remove, refresh } = useStadiums();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Stadium | null>(null);
  const [selectedStadium, setSelectedStadium] = useState<Stadium | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  const filteredStadiums = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return stadiums;

    return stadiums.filter((stadium) =>
      [stadium.name_fr, stadium.name_ar, stadium.city_fr, stadium.city_ar]
        .some((value) => value?.toLowerCase().includes(term))
    );
  }, [stadiums, search]);

  const totalPitches = stadiums.reduce(
    (total, stadium) => total + stadium.pitches_count,
    0
  );

  function openCreate() {
    setEditing(null);
    setActionError("");
    setFormOpen(true);
  }

  function openEdit(stadium: Stadium) {
    setEditing(stadium);
    setActionError("");
    setFormOpen(true);
  }

  async function handleSave(data: StadiumInput) {
    try {
      setSaving(true);
      await save(data, editing?.id);
      setFormOpen(false);
      setEditing(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(stadium: Stadium) {
    if (!window.confirm(`Supprimer le stade "${stadium.name_fr}" ?`)) return;

    try {
      setActionError("");
      await remove(stadium.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Suppression impossible.");
    }
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-[#19A66A]">
            Infrastructure sportive
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#123D32]">
            Gestion des stades
          </h1>
          <p className="mt-1 text-sm text-[#5C6E65]">
            Gérez vos complexes sportifs et leurs terrains.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123D32] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#123D32]/10 transition hover:bg-[#1D5244]"
        >
          <Plus size={18} />
          Ajouter un stade
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8E0] bg-white p-5 shadow-sm shadow-[#123D32]/[0.03]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#5C6E65]">
                Nombre de stades
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#123D32]">
                {stadiums.length}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#19A66A]">
              <Building2 size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8E0] bg-white p-5 shadow-sm shadow-[#123D32]/[0.03]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#5C6E65]">
                Nombre de terrains
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#123D32]">
                {totalPitches}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#19A66A]">
              <MapPin size={23} />
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E2E8E0] bg-white shadow-sm shadow-[#123D32]/[0.03]">
        <div className="border-b border-[#ECEFEA] p-5">
          <div className="relative max-w-md">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A9A91]"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un stade ou une ville..."
              className="w-full rounded-xl border border-[#E2E8E0] bg-[#F9FAF8] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#19A66A] focus:ring-2 focus:ring-[#19A66A]/10"
            />
          </div>
        </div>

        {actionError && (
          <p className="m-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
            {actionError}
          </p>
        )}

        {loading ? (
          <p className="p-10 text-center text-sm text-[#5C6E65]">
            Chargement des stades...
          </p>
        ) : error ? (
          <p className="p-10 text-center text-sm text-red-600">{error}</p>
        ) : (
          <StadiumList
            stadiums={filteredStadiums}
            onEdit={openEdit}
            onDelete={handleDelete}
            onManagePitches={setSelectedStadium}
          />
        )}
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F1E19]/60 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-3xl border border-[#E2E8E0] bg-white p-6 shadow-2xl">
            <h2 className="text-xl font-extrabold text-[#123D32]">
              {editing ? "Modifier le stade" : "Ajouter un stade"}
            </h2>
            <p className="mb-6 mt-1 text-sm text-[#5C6E65]">
              Renseignez les informations en français et en arabe.
            </p>

            <StadiumForm
              key={editing?.id ?? "new-stadium"}
              stadium={editing}
              saving={saving}
              onCancel={() => setFormOpen(false)}
              onSubmit={handleSave}
            />
          </div>
        </div>
      )}

      {selectedStadium && (
        <PitchManager
          key={selectedStadium.id}
          stadium={selectedStadium}
          onClose={() => setSelectedStadium(null)}
          onChanged={() => void refresh()}
        />
      )}
    </div>
  );
}
