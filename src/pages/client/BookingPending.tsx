import { useNavigate, useSearchParams } from "react-router-dom";
import { Clock, Calendar, ArrowRight } from "lucide-react";

export default function BookingPending() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const paymentId = searchParams.get("payment_id");
  const externalReference = searchParams.get("external_reference");

  return (
    <div className="max-w-lg mx-auto text-center py-12">
      <div className="w-20 h-20 mx-auto mb-8 rounded-full bg-amber-100 flex items-center justify-center">
        <Clock className="w-10 h-10 text-amber-600 animate-pulse" />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-stone-900 mb-3">
        Payment Processing
      </h1>
      <p className="text-stone-500 mb-2">
        Your payment is being processed. This usually takes a few minutes.
      </p>
      <p className="text-stone-500 mb-6">
        Once confirmed, your reservation will be updated automatically — you
        can check the status in your dashboard.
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
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-500 text-white font-semibold hover:bg-amber-600 transition-colors shadow-sm"
        >
          <Calendar className="w-4 h-4" />
          Check Status
        </button>
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50 transition-colors"
        >
          Back to Home
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
