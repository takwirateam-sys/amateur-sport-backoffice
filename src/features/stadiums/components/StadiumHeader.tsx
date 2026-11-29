
import { Plus } from "lucide-react";

type Props = {
  onCreate: () => void;
};

export default function StadiumHeader({ onCreate }: Props) {
  return (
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
        onClick={onCreate}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123D32] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#123D32]/10 transition hover:bg-[#1D5244]"
      >
        <Plus size={18} />
        Ajouter un stade
      </button>
    </div>
  );
}
