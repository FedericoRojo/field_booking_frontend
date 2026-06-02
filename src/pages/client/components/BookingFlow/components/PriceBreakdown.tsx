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
        <span className="text-stone-600 font-medium">Total Price</span>
        <span className="text-2xl font-bold text-emerald-600">${price}</span>
      </div>

      {price > 0 && (
        <div className="bg-white rounded-lg border border-stone-200 p-4 space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <CreditCard className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-semibold text-stone-700">
              Payment Breakdown
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">
              Deposit (seña) — {depositPercentage}%
            </span>
            <span className="font-semibold text-blue-600">${depositAmount}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">
              Remainder — payable in person
            </span>
            <span className="font-semibold text-stone-600">${remainder}</span>
          </div>
          <p className="text-xs text-stone-400 pt-1 border-t border-stone-100">
            You will be redirected to MercadoPago to pay the deposit.
          </p>
        </div>
      )}
    </div>
  );
}
