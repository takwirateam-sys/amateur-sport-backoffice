
"use client";

import { useState } from "react";
import { stadiumSchema } from "../schemas/stadium.schema";
import type { Stadium, StadiumInput } from "../types/stadium.types";

const emptyForm: StadiumInput = {
  name_fr: "",
  name_ar: "",
  address_fr: "",
  address_ar: "",
  city_fr: "",
  city_ar: "",
};

type Props = {
  stadium?: Stadium | null;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (data: StadiumInput) => Promise<void>;
};

export default function StadiumForm({
  stadium,
  saving,
  onCancel,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<StadiumInput>(() =>
    stadium
      ? {
          name_fr: stadium.name_fr,
          name_ar: stadium.name_ar ?? "",
          address_fr: stadium.address_fr ?? "",
          address_ar: stadium.address_ar ?? "",
          city_fr: stadium.city_fr ?? "",
          city_ar: stadium.city_ar ?? "",
        }
      : { ...emptyForm }
  );

  const [error, setError] = useState("");

  function updateField(field: keyof StadiumInput, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = stadiumSchema.safeParse(form);

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Vérifiez les champs.");
      return;
    }

    setError("");

    try {
      await onSubmit(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur d'enregistrement."
      );
    }
  }

  const fields: {
    key: keyof StadiumInput;
    label: string;
    arabic?: boolean;
  }[] = [
    { key: "name_fr", label: "Nom du stade (FR)" },
    { key: "name_ar", label: "اسم الملعب (AR)", arabic: true },
    { key: "address_fr", label: "Adresse (FR)" },
    { key: "address_ar", label: "العنوان (AR)", arabic: true },
    { key: "city_fr", label: "Ville (FR)" },
    { key: "city_ar", label: "المدينة (AR)", arabic: true },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.key}>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              {field.label}
            </label>
            <input
              required
              dir={field.arabic ? "rtl" : "ltr"}
              value={form[field.key]}
              onChange={(e) => updateField(field.key, e.target.value)}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>
        ))}
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border px-4 py-2.5 text-sm hover:bg-gray-50"
        >
          Annuler
        </button>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
        >
          {saving ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
