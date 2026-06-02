import { CheckCircle2 } from "lucide-react";

interface StepProgressBarProps {
  currentStep: number;
  steps: string[];
}

export function StepProgressBar({ currentStep, steps }: StepProgressBarProps) {
  return (
    <div className="flex items-center justify-between mb-8 relative">
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-stone-200 -z-10 rounded-full"></div>
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-emerald-500 -z-10 rounded-full transition-all duration-300"
        style={{ width: `${((currentStep - 1) / Math.max(1, steps.length - 1)) * 100}%` }}
      ></div>

      {steps.map((label, i) => (
        <div
          key={label}
          className="flex flex-col items-center gap-2 bg-stone-50 px-2"
        >
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
              currentStep > i + 1
                ? "bg-emerald-500 text-white"
                : currentStep === i + 1
                  ? "bg-emerald-600 text-white ring-4 ring-emerald-100"
                  : "bg-stone-200 text-stone-500"
            }`}
          >
            {currentStep > i + 1 ? <CheckCircle2 className="w-5 h-5" /> : i + 1}
          </div>
          <span
            className={`text-xs font-medium ${currentStep >= i + 1 ? "text-stone-900" : "text-stone-400"}`}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
