export const formatTurnPrice = (value: number) => {
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) return "-";
  return `$${normalized.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};
