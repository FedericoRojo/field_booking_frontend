import { ReservationStatusEnum } from "../../../../models";
import { statusConfigMap } from "../../utils/statusConfig";

interface StatusBadgeProps {
  status: ReservationStatusEnum;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfigMap[status];

  if (!config) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800">
        {status}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${config.className}`}
    >
      {config.icon}
      {config.label}
    </span>
  );
}
