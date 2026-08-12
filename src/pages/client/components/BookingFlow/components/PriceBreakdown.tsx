import { CreditCard } from "lucide-react";

interface PriceBreakdownProps {
  price: number;
  depositPercentage: number;
}

export function PriceBreakdown({ price, depositPercentage }: PriceBreakdownProps) {
  const depositAmount = Math.round((price * depositPercentage) / 100);
  const remainder = price - depositAmount;

  return (
    <div className="mt-6 pt-4 border-t border-stone-200 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-stone-900 font-semibold text-lg">Pagas ahora (seña)</span>
        <span className="text-2xl font-bold text-emerald-600">${depositAmount}</span>
      </div>
      <p className="text-xs text-stone-600 pt-1 border-t border-stone-100">
        Serás redirigido a la pasarela de pago para pagar la seña.
      </p>
      {price > 0 && (
        <div className="bg-white rounded-lg border border-stone-200 p-4 space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <CreditCard className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-semibold text-stone-700">
              Desglose de Pago
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">
              Seña — {depositPercentage}%
            </span>
            <span className="font-semibold text-blue-600">${depositAmount}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">
              Resto — a pagar en el lugar
            </span>
            <span className="font-semibold text-stone-600">${remainder}</span>
          </div>
        </div>
      )}
    </div>
  );
}
