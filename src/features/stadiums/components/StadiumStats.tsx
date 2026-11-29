
import { Building2, MapPin } from "lucide-react";

type Props = {
  stadiumCount: number;
  pitchCount: number;
};

export default function StadiumStats({
  stadiumCount,
  pitchCount,
}: Props) {
  const stats = [
    {
      label: "Nombre de stades",
      value: stadiumCount,
      icon: Building2,
    },
    {
      label: "Nombre de terrains",
      value: pitchCount,
      icon: MapPin,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#E2E8E0] bg-white p-5 shadow-sm shadow-[#123D32]/[0.03]"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#5C6E65]">
                  {stat.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#123D32]">
                  {stat.value}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#19A66A]">
                <Icon size={23} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
