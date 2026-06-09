import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { AlertTriangle, XCircle, Info } from 'lucide-react';

export type ConfirmType = 'danger' | 'warning' | 'info';

interface ConfirmState {
  isOpen: boolean;
  message: string;
  title: string;
  type: ConfirmType;
}

interface ConfirmContextType {
  confirm: (message: string, title?: string, type?: ConfirmType) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

const VARIANTS: Record<
  ConfirmType,
  {
    icon: React.ElementType;
    iconClass: string;
    titleClass: string;
    buttonClass: string;
  }
> = {
  danger: {
    icon: XCircle,
    iconClass: 'text-red-600 bg-red-100',
    titleClass: 'text-stone-900',
    buttonClass: 'bg-red-600 hover:bg-red-700 text-white',
  },
  warning: {
    icon: AlertTriangle,
    iconClass: 'text-amber-600 bg-amber-100',
    titleClass: 'text-stone-900',
    buttonClass: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  info: {
    icon: Info,
    iconClass: 'text-emerald-600 bg-emerald-100',
    titleClass: 'text-stone-900',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
};

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ConfirmState>({
    isOpen: false,
    message: '',
    title: '',
    type: 'warning',
  });
  
  const [resolver, setResolver] = useState<{ fn: (val: boolean) => void } | null>(null);

  const confirm = useCallback((message: string, title: string = 'Confirmar', type: ConfirmType = 'warning') => {
    setState({ isOpen: true, message, title, type });
    return new Promise<boolean>((resolve) => {
      setResolver({ fn: resolve });
    });
  }, []);

  const handleConfirm = () => {
    setState((prev) => ({ ...prev, isOpen: false }));
    if (resolver) resolver.fn(true);
  };

  const handleCancel = () => {
    setState((prev) => ({ ...prev, isOpen: false }));
    if (resolver) resolver.fn(false);
  };

  const variant = VARIANTS[state.type];
  const Icon = variant.icon;

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {state.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-stone-900/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden transform transition-all scale-100 opacity-100">
            <div className="p-6">
              <div className="flex flex-col items-center text-center">
                <div className={`p-4 rounded-full ${variant.iconClass} mb-4`}>
                  <Icon className="w-8 h-8" />
                </div>
                <h3 className={`text-xl font-bold mb-2 ${variant.titleClass}`}>
                  {state.title}
                </h3>
                <p className="text-stone-600">
                  {state.message}
                </p>
              </div>
            </div>
            <div className="p-4 bg-stone-50 flex justify-end gap-3 border-t border-stone-200">
              <button
                onClick={handleCancel}
                className="px-4 py-2 text-sm font-semibold text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirm}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${variant.buttonClass}`}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (context === undefined) {
    throw new Error('useConfirm must be used within a ConfirmProvider');
  }
  return context.confirm;
}
