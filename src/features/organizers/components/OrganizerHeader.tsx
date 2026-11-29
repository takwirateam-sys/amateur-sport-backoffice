
import { Plus, ShieldCheck } from "lucide-react";

type Props = {
  onCreate: () => void;
};

export default function OrganizerHeader({ onCreate }: Props) {
  return (
    <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#19A66A]">
          <ShieldCheck size={17} />
          Administration
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#123D32] sm:text-3xl">
          Responsables
        </h1>

        <p className="mt-1 text-sm text-[#6B7B72]">
          Gérez les responsables de la plateforme TAKWIRA.
        </p>
      </div>

      <button
        onClick={onCreate}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123D32] px-5 py-3 text-sm font-semibold text-white shadow-[0_5px_15px_rgba(18,61,50,0.15)] transition hover:bg-[#1D5244] active:scale-[0.98]"
      >
        <Plus size={18} />
        Ajouter un responsable
      </button>
    </header>
  );
}
