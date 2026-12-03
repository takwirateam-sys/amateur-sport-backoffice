
"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import type { Stadium, StadiumInput } from "../types/stadium.types";
import { stadiumSchema } from "../schemas/stadium.schema";
import {
  TUNISIA_GOVERNORATES,
  getDelegationsByGovernorate,
} from "../data/tunisia-regions";

type StadiumFormProps = {
  stadium: Stadium | null;
  saving: boolean;
  onSubmit: (data: StadiumInput) => Promise<void>;
  onCancel: () => void;
};

export function StadiumForm({
  stadium,
  saving,
  onSubmit,
  onCancel,
}: StadiumFormProps) {
  const [form, setForm] = useState<StadiumInput>(() => ({
    name_fr: stadium?.name_fr ?? "",
    name_ar: stadium?.name_ar ?? "",
    address_fr: stadium?.address_fr ?? "",
    address_ar: stadium?.address_ar ?? "",
    governorate_code: stadium?.governorate_code ?? "",
    delegation_code: stadium?.delegation_code ?? "",
  }));

  const [error, setError] = useState("");

  const delegations = getDelegationsByGovernorate(
    form.governorate_code
  );

  function handleChange(field: keyof StadiumInput, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    const result = stadiumSchema.safeParse(form);

    if (!result.success) {
      setError(
        result.error.issues[0]?.message ?? "Formulaire invalide"
      );
      return;
    }

    try {
      await onSubmit(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-gray-700";

  const selectClass = `${inputClass} appearance-none pr-10`;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Nom du stade */}
      <div>
        <label className={labelClass} htmlFor="name_fr">
          Nom du stade (français) *
        </label>

        <input
          id="name_fr"
          type="text"
          value={form.name_fr}
          onChange={(e) => handleChange("name_fr", e.target.value)}
          className={inputClass}
          placeholder="Ex : Stade municipal"
          required
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="name_ar">
          Nom du stade (arabe) *
        </label>

        <input
          id="name_ar"
          type="text"
          dir="rtl"
          value={form.name_ar}
          onChange={(e) => handleChange("name_ar", e.target.value)}
          className={inputClass}
          placeholder="اسم الملعب"
          required
        />
      </div>

      {/* Gouvernorat */}
      <div>
        <label className={labelClass} htmlFor="governorate_code">
          Gouvernorat / الولاية *
        </label>

        <div className="relative">
          <select
            id="governorate_code"
            value={form.governorate_code}
            onChange={(e) => {
              setForm((previous) => ({
                ...previous,
                governorate_code: e.target.value,
                delegation_code: "",
              }));
            }}
            className={selectClass}
            required
          >
            <option value="">Sélectionner un gouvernorat</option>

            {TUNISIA_GOVERNORATES.map((governorate) => (
              <option
                key={governorate.code}
                value={governorate.code}
              >
                {governorate.name_fr} / {governorate.name_ar}
              </option>
            ))}
          </select>

          <ChevronDown
            size={18}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
        </div>
      </div>

      {/* Délégation */}
      <div>
        <label className={labelClass} htmlFor="delegation_code">
          Ville / Délégation / المعتمدية *
        </label>

        <div className="relative">
          <select
            id="delegation_code"
            value={form.delegation_code}
            onChange={(e) =>
              handleChange("delegation_code", e.target.value)
            }
            className={selectClass}
            disabled={!form.governorate_code}
            required
          >
            <option value="">Sélectionner une délégation</option>

            {delegations.map((delegation) => (
              <option
                key={delegation.code}
                value={delegation.code}
              >
                {delegation.name_fr} / {delegation.name_ar}
              </option>
            ))}
          </select>

          <ChevronDown
            size={18}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
        </div>
      </div>

      {/* Adresse */}
      <div>
        <label className={labelClass} htmlFor="address_fr">
          Adresse (français) *
        </label>

        <input
          id="address_fr"
          type="text"
          value={form.address_fr}
          onChange={(e) => handleChange("address_fr", e.target.value)}
          className={inputClass}
          placeholder="Adresse du stade"
          required
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="address_ar">
          Adresse (arabe) *
        </label>

        <input
          id="address_ar"
          type="text"
          dir="rtl"
          value={form.address_ar}
          onChange={(e) => handleChange("address_ar", e.target.value)}
          className={inputClass}
          placeholder="عنوان الملعب"
          required
        />
      </div>

      {/* Erreur */}
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Annuler
        </button>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving
            ? "Enregistrement..."
            : stadium
              ? "Modifier"
              : "Créer le stade"}
        </button>
      </div>
    </form>
  );
}
