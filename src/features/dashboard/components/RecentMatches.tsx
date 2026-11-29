
import { CalendarDays } from "lucide-react";

type Match = {
  id: string;
  title_fr: string | null;
  starts_at: string;
  status: string;
  format: string;
};

type Props = {
  matches: Match[];
};

const statusLabels: Record<string, string> = {
  draft: "Brouillon",
  published: "Publié",
  cancelled: "Annulé",
  completed: "Terminé",
};

const statusStyles: Record<string, string> = {
  draft: "bg-amber-50 text-amber-700",
  published: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-rose-50 text-rose-700",
  completed: "bg-slate-100 text-slate-600",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function RecentMatches({ matches }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E2E8E0] bg-white shadow-[0_4px_20px_rgba(18,61,50,0.04)]">
      <div className="flex items-center justify-between border-b border-[#ECEFEA] px-6 py-5">
        <div>
          <h2 className="font-bold text-[#123D32]">Derniers matchs</h2>
          <p className="mt-1 text-sm text-[#8A9890]">
            Les six derniers matchs créés
          </p>
        </div>

        <CalendarDays size={20} className="text-[#19A66A]" />
      </div>

      {matches.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <CalendarDays className="mx-auto text-[#A7B4AC]" size={30} />
          <p className="mt-3 font-medium text-[#123D32]">
            Aucun match pour le moment
          </p>
          <p className="mt-1 text-sm text-[#8A9890]">
            Les nouveaux matchs apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#ECEFEA]">
          {matches.map((match) => (
            <div
              key={match.id}
              className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#123D32]">
                  {match.title_fr}
                </p>
                <p className="mt-1 text-xs text-[#8A9890]">
                  {formatDate(match.starts_at)} · {match.format}
                </p>
              </div>

              <span
                className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                  statusStyles[match.status] ??
                  "bg-slate-100 text-slate-600"
                }`}
              >
                {statusLabels[match.status] ?? match.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
