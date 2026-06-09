import { useState, useEffect } from 'react';
import { Payment, PaymentStatusEnum } from '../../models';
import { paymentService } from '../../services/paymentService';
import {
  DollarSign,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useConfirm } from '../../contexts/ConfirmContext';

interface PaymentDetailsProps {
  reservationId: number;
  finalPrice: number;
  onPaymentUpdated?: () => void;
}

const METHOD_LABELS: Record<number, string> = {
  1: 'Efectivo',
  2: 'Online',
};

function getPaymentStatusBadge(status: PaymentStatusEnum) {
  switch (status) {
    case PaymentStatusEnum.PAID:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
          <CheckCircle2 className="w-3 h-3" /> Pagado
        </span>
      );
    case PaymentStatusEnum.PENDING:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
          <Clock className="w-3 h-3" /> Pendiente
        </span>
      );
    case PaymentStatusEnum.FAILED:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
          <XCircle className="w-3 h-3" /> Fallido
        </span>
      );
    case PaymentStatusEnum.REFUNDED:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
          <AlertCircle className="w-3 h-3" /> Reembolsado
        </span>
      );
    case PaymentStatusEnum.CANCELLED:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-600">
          <XCircle className="w-3 h-3" /> Cancelado
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-800">
          {status}
        </span>
      );
  }
}

export default function PaymentDetails({ reservationId, finalPrice, onPaymentUpdated }: PaymentDetailsProps) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const confirm = useConfirm();
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPayments = async () => {
    try {
      setError(null);
      const data = await paymentService.getByReservation(reservationId);
      setPayments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar pagos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadPayments();
  }, [reservationId]);

  const handleMarkAsPaid = async (paymentId: number) => {
    const isConfirmed = await confirm('¿Marcar este pago como pagado?', 'Confirmar Pago', 'info');
    if (!isConfirmed) return;

    setUpdatingId(paymentId);
    try {
      setError(null);
      await paymentService.updateStatus(paymentId, PaymentStatusEnum.PAID);
      await loadPayments();
      onPaymentUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar pago');
    } finally {
      setUpdatingId(null);
    }
  };

  // Calculate summary amounts
  const totalPaid = payments
    .filter((p) => p.status === PaymentStatusEnum.PAID)
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const pendingToPay = Number(finalPrice) - totalPaid;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4 text-stone-400">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className="mt-5 pt-5 border-t border-stone-100">
      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
        <DollarSign className="w-3.5 h-3.5" /> Detalles de Pago
      </h4>

      {error && (
        <div className="mb-3 px-3 py-2 text-sm text-red-700 bg-red-50 rounded-lg border border-red-100">
          {error}
        </div>
      )}

      {payments.length === 0 ? (
        <div className="text-sm text-stone-500 text-center py-3">
          No hay pagos registrados.
        </div>
      ) : (
        <>
          {/* Payments list */}
          <div className="space-y-2 mb-4">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-stone-50 border border-stone-100"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-stone-900">
                      ${Number(payment.amount).toLocaleString()}
                    </span>
                    <span className="text-xs text-stone-400">
                      {METHOD_LABELS[payment.method_id] || `Método #${payment.method_id}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getPaymentStatusBadge(payment.status)}
                    {payment.paid_at && (
                      <span className="text-xs text-stone-400">
                        {new Date(payment.paid_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {payment.status === PaymentStatusEnum.PENDING && (
                  <button
                    onClick={() => handleMarkAsPaid(payment.id)}
                    disabled={updatingId === payment.id}
                    className="shrink-0 py-1.5 px-3 text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm flex items-center gap-1"
                  >
                    {updatingId === payment.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3" />
                    )}
                    Marcar Pagado
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm">
            <div className="flex items-center gap-4">
              <span className="text-stone-500">
                Total: <span className="font-bold text-stone-900">${Number(finalPrice).toLocaleString()}</span>
              </span>
              <span className="text-emerald-600">
                Pagado: <span className="font-bold">${totalPaid.toLocaleString()}</span>
              </span>
            </div>
            {pendingToPay > 0 && (
              <span className="text-amber-600 font-semibold">
                Restante: ${pendingToPay.toLocaleString()}
              </span>
            )}
            {pendingToPay <= 0 && payments.length > 0 && (
              <span className="text-emerald-600 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Pagado en su totalidad
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
