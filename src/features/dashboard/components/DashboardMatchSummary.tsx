
type Props = {
  published: number;
  completed: number;
  matches: number;
};

export default function DashboardMatchSummary({
  published,
  completed,
  matches,
}: Props) {
  return (
    <div className="rounded-2xl border border-[#E2E8E0] bg-[#123D32] p-6 text-white shadow-[0_4px_20px_rgba(18,61,50,0.10)]">
      <p className="text-sm font-medium text-[#A7D9C0]">
        MATCHS PUBLIÉS
      </p>

      <p className="mt-3 text-5xl font-bold">
        {published.toLocaleString("fr-FR")}
      </p>

      <p className="mt-2 text-sm text-[#C5D8CF]">
        Matchs actuellement visibles par les joueurs.
      </p>

      <div className="mt-8 h-px bg-white/15" />

      <div className="mt-5 flex items-center justify-between text-sm">
        <span className="text-[#C5D8CF]">Matchs terminés</span>
        <span className="font-semibold">{completed}</span>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-[#C5D8CF]">Total des matchs</span>
        <span className="font-semibold">{matches}</span>
      </div>
    </div>
  );
}
