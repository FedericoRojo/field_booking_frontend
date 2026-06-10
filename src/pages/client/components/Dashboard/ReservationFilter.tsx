import { ReservationStatusEnum } from "../../../../models";
import { statusConfigMap } from "../../utils/statusConfig";

interface ReservationFilterProps {
  statusFilter: ReservationStatusEnum | null;
  setStatusFilter: (status: ReservationStatusEnum | null) => void;
  loadReservations: (page: number, status?: ReservationStatusEnum | null) => void;
}

export function ReservationFilter({
  statusFilter,
  setStatusFilter,
  loadReservations,
}: ReservationFilterProps) {
  return (
    <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
      <button
        onClick={() => {
          setStatusFilter(null);
          loadReservations(1, null);
        }}
        className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
          statusFilter === null
            ? "bg-stone-800 text-white shadow-sm"
            : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-50"
        }`}
      >
        Todas
      </button>
      {Object.values(ReservationStatusEnum).map((status) => (
        <button
          key={status}
          onClick={() => {
            setStatusFilter(status);
            loadReservations(1, status);
          }}
          className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            statusFilter === status
              ? "bg-stone-800 text-white shadow-sm"
              : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-50"
          }`}
        >
          <span className={statusFilter === status ? "text-white" : ""}>
            {statusConfigMap[status]?.icon}
          </span>
          {statusConfigMap[status]?.label || status}
        </button>
      ))}
    </div>
  );
}
