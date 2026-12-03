
import { useState, type FormEvent } from "react";
import { X, Loader2, AlertCircle } from "lucide-react";
import type {
  Organizer,
  OrganizerInput,
} from "../types/organizer.types";

type Props = {
  organizer: Organizer | null;
  saving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (input: OrganizerInput) => Promise<void>;
};

const inputClass =
  "w-full rounded-xl border border-[#E2E8E0] bg-white px-4 py-3 text-sm text-[#0F1E19] outline-none transition placeholder:text-[#9AA79F] focus:border-[#19A66A] focus:ring-4 focus:ring-[#19A66A]/10";

export default function OrganizerFormModal({
  organizer,
  saving,
  error,
  onClose,
  onSubmit,
}: Props) {
  const [fullName, setFullName] = useState(organizer?.full_name ?? "");
  const [phone, setPhone] = useState(organizer?.phone ?? "");
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    try {
      await onSubmit({
        full_name: fullName.trim(),
        phone: phone.trim(),
      });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Impossible d'enregistrer."
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F1E19]/50 p-4 backdrop-blur-sm">
      <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#123D32] px-6 py-5 text-white">
          <div>
            <h2 className="text-lg font-bold">
              {organizer ? "Modifier le responsable" : "Nouveau responsable"}
            </h2>
            <p className="mt-1 text-xs text-white/65">
              Informations du compte organisateur
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl p-2 transition hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {(formError || error) && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              {formError || error}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#123D32]">
              Nom complet
            </label>
            <input
              required
              minLength={2}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Ex. Mohamed Ben Ali"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#123D32]">
              Numéro de téléphone
            </label>
            <input
              required
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+216XXXXXXXX"
              className={inputClass}
            />
            <p className="mt-2 text-xs text-[#8A9890]">
              Format international avec indicatif du pays.
            </p>
          </div>

          {!organizer && (
            <div className="rounded-xl border border-[#DDEDE2] bg-[#F4FAF5] p-3 text-xs leading-5 text-[#52645A]">
             {`Le responsable utilisera son numéro de téléphone pour
              s'authentifier avec un code OTP.`}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-[#ECEFEA] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-xl border border-[#E2E8E0] px-5 py-3 text-sm font-semibold text-[#52645A] transition hover:bg-[#F9FAF8]"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123D32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1D5244] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 size={17} className="animate-spin" />}
              {organizer ? "Enregistrer" : "Créer le responsable"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
