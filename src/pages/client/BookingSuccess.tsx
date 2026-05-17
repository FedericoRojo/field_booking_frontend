import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Calendar, ArrowRight } from "lucide-react";

export default function BookingSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const paymentId = searchParams.get("payment_id");
  const externalReference = searchParams.get("external_reference");
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="max-w-lg mx-auto text-center py-12">
      <div
        className={`relative w-20 h-20 mx-auto mb-8 rounded-full bg-emerald-100 flex items-center justify-center transition-transform duration-500 ${showConfetti ? "scale-110" : "scale-100"}`}
      >
        <CheckCircle2 className="w-10 h-10 text-emerald-600" />
        {showConfetti && (
          <span className="absolute inset-0 rounded-full animate-ping bg-emerald-200 opacity-40" />
        )}
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-stone-900 mb-3">
        Payment Confirmed!
      </h1>
      <p className="text-stone-500 mb-2">
        Your deposit has been received and your reservation is now confirmed.
      </p>

      {(paymentId || externalReference) && (
        <div className="bg-stone-50 rounded-xl border border-stone-200 p-4 mb-8 inline-block text-left text-sm text-stone-600">
          {paymentId && (
            <p>
              <span className="font-medium text-stone-700">Payment ID:</span>{" "}
              {paymentId}
            </p>
          )}
          {externalReference && (
            <p className="mt-1">
              <span className="font-medium text-stone-700">Reference:</span>{" "}
              {externalReference}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
        <button
          onClick={() => navigate("/dashboard")}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
        >
          <Calendar className="w-4 h-4" />
          View My Reservations
        </button>
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50 transition-colors"
        >
          Book Another Field
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
