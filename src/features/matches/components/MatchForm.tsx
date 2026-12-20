
"use client";

import { useState, type ReactNode, type SelectHTMLAttributes } from "react";
import { ChevronDown, Loader2, X } from "lucide-react";
import type { Match, MatchFormat } from "../types/match.types";

type MatchFormProps = {
  match: Match | null;
  venues: { id: string; name_fr: string }[];
  pitches: { id: string; name_fr: string; venue_id?: string }[];
  organizers: { id: string; full_name: string; phone?: string }[];
  saving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (data: FormData) => Promise<void>;
};

const CAPACITY_BY_FORMAT: Record<MatchFormat, number> = {
  "5v5": 10,
  "6v6": 12,
  "7v7": 14,
  "8v8": 16,
};

const inputClass =
  "w-full rounded-xl border border-[#E2E8E0] bg-[#F9FAF8] px-3.5 py-3 text-sm text-[#123D32] outline-none transition focus:border-[#19A66A] focus:ring-2 focus:ring-[#19A66A]/10 disabled:cursor-not-allowed disabled:opacity-50";

function toLocalDateTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function MatchForm({
  match,
  venues,
  pitches,
  organizers,
  saving,
  error,
  onClose,
  onSubmit,
}: MatchFormProps) {
  const initialVenue =
    pitches.find((pitch) => pitch.id === match?.pitch_id)?.venue_id ?? "";

  const [selectedVenue, setSelectedVenue] = useState(initialVenue);
  const [selectedFormat, setSelectedFormat] = useState<MatchFormat>(match?.format ?? "5v5");
  const [capacity, setCapacity] = useState(match?.capacity ?? 10);

  const availablePitches = pitches.filter(
    (pitch) => pitch.venue_id === selectedVenue
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F1E19]/50 p-4 backdrop-blur-sm">
      <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#123D32] px-6 py-5 text-white">
          <div>
            <p className="text-xs font-medium text-[#A7F3D0]">
              TAKWIRA · MATCH MANAGEMENT
            </p>
            <h2 className="mt-1 text-xl font-bold">
              {match ? "Modifier le match" : "Créer un match"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 transition hover:bg-white/10"
          >
            <X size={21} />
          </button>
        </div>

        <form
          action={onSubmit}
          className="max-h-[75vh] space-y-5 overflow-y-auto p-6"
        >
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <h3 className="mb-3 text-sm font-bold text-[#123D32]">
              Informations générales
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Titre du match *">
                <input
                  name="title_fr"
                  required
                  minLength={2}
                  defaultValue={match?.title_fr ?? ""}
                  placeholder="Ex : Match du vendredi"
                  className={inputClass}
                />
              </Field>

              <Field label="Titre en arabe">
                <input
                  name="title_ar"
                  dir="rtl"
                  defaultValue={match?.title_ar ?? ""}
                  placeholder="اسم المباراة"
                  className={inputClass}
                />
              </Field>

              <Field label="Format *">
                <SelectField
                  name="format"
                  value={selectedFormat}
                  onChange={(event) => {
                    const nextFormat = event.target.value as MatchFormat;
                    setSelectedFormat(nextFormat);
                    setCapacity(CAPACITY_BY_FORMAT[nextFormat]);
                  }}
                >
                  <option value="5v5">5 contre 5</option>
                  <option value="6v6">6 contre 6</option>
                  <option value="7v7">7 contre 7</option>
                  <option value="8v8">8 contre 8</option>
                </SelectField>
              </Field>

              <Field label="Capacité totale de joueurs *">
                <input
                  name="capacity"
                  type="number"
                  min="1"
                  required
                  value={capacity}
                  onChange={(event) => setCapacity(Number(event.target.value))}
                  className={inputClass}
                />
              </Field>
              
            <Field label="Nombre maximum de joueurs en liste d'attente">
              <input
                name="waitlist_capacity"
                type="number"
                min="0"
                max="100"
                required
                defaultValue={match?.waitlist_capacity ?? 0}
                className={inputClass}
              />
              <p className="text-xs text-[#829087]">
                {`0 = liste d'attente désactivée.`}
              </p>
            </Field>
            </div>
          </div>

          <div className="border-t border-[#ECEFEA] pt-5">
            <h3 className="mb-3 text-sm font-bold text-[#123D32]">
              Date et horaires
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Début *">
                <input
                  name="starts_at"
                  type="datetime-local"
                  required
                  defaultValue={toLocalDateTime(match?.starts_at)}
                  className={inputClass}
                />
              </Field>
              <Field label="Fin *">
                <input
                  name="ends_at"
                  type="datetime-local"
                  required
                  defaultValue={toLocalDateTime(match?.ends_at)}
                  className={inputClass}
                />
              </Field>
            </div>
          </div>

          <div className="border-t border-[#ECEFEA] pt-5">
            <h3 className="mb-3 text-sm font-bold text-[#123D32]">
              Stade et terrain
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Stade *">
                <SelectField
                  value={selectedVenue}
                  onChange={(e) => setSelectedVenue(e.target.value)}
                  required
                >
                  <option value="">Choisir un stade</option>
                  {venues.map((venue) => (
                    <option key={venue.id} value={venue.id}>
                      {venue.name_fr}
                    </option>
                  ))}
                </SelectField>
              </Field>

              <Field label="Terrain *">
                <SelectField
                  name="pitch_id"
                  required
                  defaultValue={match?.pitch_id ?? ""}
                  key={selectedVenue}
                  disabled={!selectedVenue}
                >
                  <option value="">Choisir un terrain</option>
                  {availablePitches.map((pitch) => (
                    <option key={pitch.id} value={pitch.id}>
                      {pitch.name_fr}
                    </option>
                  ))}
                </SelectField>
              </Field>

              <Field label="Lien Google Maps du stade">
                <input
                  name="google_maps_url"
                  type="url"
                  inputMode="url"
                  defaultValue={match?.google_maps_url ?? ""}
                  placeholder="https://maps.app.goo.gl/..."
                  className={inputClass}
                />
                <p className="text-xs text-[#829087]">
                  Colle le lien de partage Google Maps pour guider les joueurs jusqu'au stade.
                </p>
              </Field>
            </div>
          </div>

          <div className="border-t border-[#ECEFEA] pt-5">
            <h3 className="mb-3 text-sm font-bold text-[#123D32]">
              Responsable et paiement
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Responsable">
                <SelectField
                  name="organizer_id"
                  defaultValue={match?.organizer_id ?? ""}
                >
                  <option value="">Non attribué</option>
                  {organizers.map((organizer) => (
                    <option key={organizer.id} value={organizer.id}>
                      {organizer.full_name}
                      {organizer.phone ? ` · ${organizer.phone}` : ""}
                    </option>
                  ))}
                </SelectField>
              </Field>

              <Field label="Prix par joueur (TND)">
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.001"
                  defaultValue={
                    match ? (match.price_millimes / 1000).toFixed(3) : "0.000"
                  }
                  className={inputClass}
                />
              </Field>

              <Field label="Mode de paiement">
                <SelectField
                  name="payment_method"
                  defaultValue={match?.payment_method ?? "on_site"}
                >
                  <option value="on_site">Sur place</option>
                  <option value="online">En ligne</option>
                </SelectField>
              </Field>

              <Field label="Statut">
                <SelectField
                  name="status"
                  defaultValue={match?.status ?? "draft"}
                >
                  <option value="draft">Brouillon</option>
                  <option value="published">Publié</option>
                  <option value="cancelled">Annulé</option>
                  <option value="completed">Terminé</option>
                </SelectField>
              </Field>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#ECEFEA] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-[#E2E8E0] px-5 py-3 text-sm font-semibold text-[#52645B] transition hover:bg-[#F9FAF8]"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123D32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1D5244] disabled:opacity-60"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {saving
                ? "Enregistrement..."
                : match
                  ? "Enregistrer les modifications"
                  : "Créer le match"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SelectField({
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        {...props}
        className={`${inputClass} appearance-none cursor-pointer pr-11`}
      >
        {children}
      </select>
      <ChevronDown
        size={17}
        strokeWidth={2}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5C6E65]"
      />
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0 space-y-2">
      <span className="block text-xs font-semibold text-[#52645B]">
        {label}
      </span>
      {children}
    </label>
  );
}
