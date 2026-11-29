
"use client";

import { useMemo, useState } from "react";
import { AlertCircle, X } from "lucide-react";

import { useOrganizers } from "../hooks/useOrganizers";
import type {
  Organizer,
  OrganizerInput,
} from "../types/organizer.types";

import OrganizerHeader from "./OrganizerHeader";
import OrganizerStats from "./OrganizerStats";
import OrganizerTable from "./OrganizerTable";
import OrganizerFormModal from "./OrganizerFormModal";
import OrganizerDeleteModal from "./OrganizerDeleteModal";

export default function OrganizerManagement() {
  const {
    organizers,
    loading,
    saving,
    error,
    setError,
    loadOrganizers,
    saveOrganizer,
    removeOrganizer,
  } = useOrganizers();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Organizer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Organizer | null>(null);
  const [success, setSuccess] = useState("");

  const filteredOrganizers = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return organizers;

    return organizers.filter(
      (organizer) =>
        (organizer.full_name ?? "").toLowerCase().includes(query) ||
        organizer.phone.toLowerCase().includes(query)
    );
  }, [organizers, search]);

  function openCreate() {
    setEditing(null);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEdit(organizer: Organizer) {
    setEditing(organizer);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  async function handleSave(input: OrganizerInput) {
    await saveOrganizer(input, editing?.id);

    setModalOpen(false);
    setEditing(null);
    setSuccess(
      editing
        ? "Organisateur modifié avec succès."
        : "Organisateur créé avec succès."
    );
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      await removeOrganizer(deleteTarget.id);
      setDeleteTarget(null);
      setSuccess("Organisateur supprimé avec succès.");
    } catch {
      // L'erreur est déjà enregistrée dans le hook.
    }
  }

  return (
    <div className="space-y-7">
      <OrganizerHeader onCreate={openCreate} />

      {error && !modalOpen && !deleteTarget && (
        <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
          <button onClick={() => setError("")} className="ml-auto">
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between rounded-xl border border-[#BCE8CE] bg-[#E8F5E9] p-4 text-sm font-medium text-[#123D32]">
          {success}
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      <OrganizerStats
        total={organizers.length}
        filtered={filteredOrganizers.length}
      />

      <OrganizerTable
        organizers={filteredOrganizers}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        onRefresh={() => void loadOrganizers()}
        onEdit={openEdit}
        onDelete={(organizer) => {
          setError("");
          setDeleteTarget(organizer);
        }}
      />

      {modalOpen && (
        <OrganizerFormModal
          organizer={editing}
          saving={saving}
          error={error}
          onClose={() => {
            if (!saving) {
              setModalOpen(false);
              setError("");
            }
          }}
          onSubmit={handleSave}
        />
      )}

      {deleteTarget && (
        <OrganizerDeleteModal
          organizer={deleteTarget}
          saving={saving}
          error={error}
          onClose={() => {
            if (!saving) {
              setDeleteTarget(null);
              setError("");
            }
          }}
          onConfirm={() => void handleDelete()}
        />
      )}
    </div>
  );
}
