
import { Clock3 } from "lucide-react";

export default function DashboardHeader() {
  return (
    <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <p className="text-sm font-semibold text-[#19A66A]">
          VUE D’ENSEMBLE
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#123D32]">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Bienvenue sur votre espace d’administration TAKWIRA.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-[#E2E8E0] bg-white px-4 py-2.5 text-sm text-[#5C6E65] shadow-sm">
        <Clock3 size={16} />
        <span suppressHydrationWarning>
          {new Intl.DateTimeFormat("fr-FR", {
            dateStyle: "long",
          }).format(new Date())}
        </span>
      </div>
    </section>
  );
}
