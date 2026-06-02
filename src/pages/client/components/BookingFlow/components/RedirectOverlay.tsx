import { CreditCard } from "lucide-react";

export function RedirectOverlay() {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-blue-100 flex items-center justify-center">
        <CreditCard className="w-8 h-8 text-blue-600 animate-pulse" />
      </div>
      <h2 className="text-2xl font-bold text-stone-900 mb-2">
        Redirecting to MercadoPago...
      </h2>
      <p className="text-stone-500 mb-6">
        You will be redirected to complete your deposit payment.
      </p>
      <div className="flex justify-center">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </div>
    </div>
  );
}
