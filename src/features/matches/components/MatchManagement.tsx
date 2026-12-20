
"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Trophy } from "lucide-react";

import { useMatches } from "../hooks/useMatches";
import type {
  Match,
  MatchInput,
  MatchFormat,
  MatchStatus,
} from "../types/match.types";

import MatchForm from "./MatchForm";
import MatchTable from "./MatchTable";
import MatchStats from "./MatchStats";

export default function MatchManagement() {
  const {
    matches,
    venues,
    pitches,
    organizers,
    loading,
    error,
    save,
    remove,
  } = useMatches();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Match | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [formError, setFormError] = useState("");

  const filteredMatches = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return matches;

    return matches.filter((match) =>
      [
        match.title_fr,
        match.stadium_name,
        match.pitch_name,
        match.organizer_name ?? "",
        match.status,
        match.format,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [matches, search]);

  function openCreate() {
    setEditing(null);
    setFormError("");
    setFeedback("");
    setShowForm(true);
  }

  function openEdit(match: Match) {
    setEditing(match);
    setFormError("");
    setFeedback("");
    setShowForm(true);
  }

  async function handleSave(formData: FormData) {
    setSaving(true);
    setFormError("");

    try {
      const startsAt = String(formData.get("starts_at"));
      const endsAt = String(formData.get("ends_at"));
      const organizerId = String(formData.get("organizer_id") ?? "");
      const status = String(formData.get("status")) as MatchStatus;

      if (new Date(endsAt) <= new Date(startsAt)) {
        throw new Error(
          "L'heure de fin doit être après l'heure de début."
        );
      }

      if (status === "published" && !organizerId) {
        throw new Error(
          "Un responsable est obligatoire pour publier un match."
        );
      }

      const input: MatchInput = {
        title_fr: String(formData.get("title_fr")).trim(),
        title_ar: String(formData.get("title_ar")).trim(),
        starts_at: new Date(startsAt).toISOString(),
        ends_at: new Date(endsAt).toISOString(),
        format: String(formData.get("format")) as MatchFormat,
        capacity: Number(formData.get("capacity")),
        waitlist_capacity: Number(formData.get("waitlist_capacity")),
        price_millimes: Math.round(
          Number(formData.get("price")) * 1000
        ),
        payment_method: String(
          formData.get("payment_method")
        ) as "on_site" | "online",
        status,
        organizer_id: organizerId,
        pitch_id: String(formData.get("pitch_id")),
        google_maps_url: String(formData.get("google_maps_url") ?? "").trim() || null,
      };

      if (!input.title_fr) {
        throw new Error("Le titre français est obligatoire.");
      }

      if (!input.pitch_id) {
        throw new Error("Sélectionne un terrain.");
      }

      if (input.google_maps_url) {
        let mapUrl: URL;
        try {
          mapUrl = new URL(input.google_maps_url);
        } catch {
          throw new Error("Le lien Google Maps est invalide.");
        }
        const host = mapUrl.hostname.toLowerCase();
        const isGoogleMapsHost =
          host === "maps.app.goo.gl" ||
          host === "goo.gl" ||
          host === "maps.google.com" ||
          /^maps\\.google\\.[a-z.]+$/.test(host) ||
          /^(www\\.)?google\\.[a-z.]+$/.test(host);
        const isMapsPath =
          host === "maps.app.goo.gl" ||
          (host === "goo.gl" && mapUrl.pathname.startsWith("/maps")) ||
          host.startsWith("maps.google.") ||
          mapUrl.pathname.startsWith("/maps");
        if (mapUrl.protocol !== "https:" || !isGoogleMapsHost || !isMapsPath) {
          throw new Error("Utilise un lien de partage Google Maps valide (HTTPS).");
        }
      }

      if (!input.capacity || input.capacity < 1) {
        throw new Error(
          "La capacité doit être supérieure à zéro."
        );
      }
      if (
          !Number.isInteger(input.waitlist_capacity) ||
          input.waitlist_capacity < 0 ||
          input.waitlist_capacity > 100
        ) {
            throw new Error(
              "La capacité de la liste d'attente doit être comprise entre 0 et 100."
            );
          }

      if (
        !Number.isFinite(input.price_millimes) ||
        input.price_millimes < 0
      ) {
        throw new Error("Le prix est invalide.");
      }

      await save(input, editing?.id);

      setShowForm(false);
      setEditing(null);
      setFeedback(
        editing
          ? "Match modifié avec succès."
          : "Match créé avec succès."
      );
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(match: Match) {
    const confirmed = window.confirm(
      `Supprimer le match « ${match.title_fr} » ? Cette action est irréversible.`
    );

    if (!confirmed) return;

    setDeleting(match.id);
    setFeedback("");

    try {
      await remove(match.id);
      setFeedback("Match supprimé avec succès.");
    } catch (err) {
      setFeedback(
        err instanceof Error
          ? err.message
          : "Impossible de supprimer ce match."
      );
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-7">
      {/* En-tête */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[#19A66A]">
            <Trophy size={16} />
            <span className="font-semibold">
              Gestion sportive
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#123D32] sm:text-3xl">
            Gestion des matchs
          </h1>

          <p className="mt-1 text-sm text-[#6B7280]">
            Crée, organise et gère les matchs TAKWIRA.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123D32] px-5 py-3 text-sm font-semibold text-white shadow-[0_5px_15px_rgba(18,61,50,0.15)] transition hover:bg-[#1D5244]"
        >
          <Plus size={18} />
          Créer un match
        </button>
      </header>

      {/* Statistiques */}
      <MatchStats matches={matches} />

      {/* Messages */}
      {feedback && (
        <div className="rounded-xl border border-[#B7E4C7] bg-[#E8F5E9] px-4 py-3 text-sm text-[#123D32]">
          {feedback}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Tableau et recherche */}
      <section className="overflow-hidden rounded-2xl border border-[#E2E8E0] bg-white shadow-[0_4px_20px_rgba(18,61,50,0.04)]">
        <div className="flex flex-col gap-4 border-b border-[#ECEFEA] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-[#123D32]">
              Tous les matchs
            </h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              {matches.length} match(s) enregistré(s)
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9890]"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un match..."
              className="w-full rounded-xl border border-[#E2E8E0] bg-[#F9FAF8] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#19A66A] focus:ring-2 focus:ring-[#19A66A]/10"
            />
          </div>
        </div>

        <MatchTable
          matches={filteredMatches}
          loading={loading}
          deleting={deleting}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      </section>

      {/* Formulaire */}
      {showForm && (
        <MatchForm
          key={editing?.id ?? "new"}
          match={editing}
          venues={venues}
          pitches={pitches}
          organizers={organizers}
          saving={saving}
          error={formError}
          onClose={() => {
            if (!saving) setShowForm(false);
          }}
          onSubmit={handleSave}
        />
      )}
    </div>
  );
}
