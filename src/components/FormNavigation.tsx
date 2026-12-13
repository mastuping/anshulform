import React from 'react';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';

interface FormNavigationProps {
  currentStep: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
  isSubmitting?: boolean;
}

export const FormNavigation: React.FC<FormNavigationProps> = ({
  currentStep,
  totalSteps,
  onPrev,
  onNext,
  isSubmitting = false,
}) => {
  const isFinalStep = currentStep === totalSteps;

  return (
    <div className="mt-10 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-bordergrey pt-7 sm:flex-row sm:items-center">
      <div>
        {currentStep > 1 && (
          <button
            type="button"
            onClick={onPrev}
            disabled={isSubmitting}
            className="btn-outline w-full sm:w-auto"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous</span>
          </button>
        )}
      </div>

      <div className="flex items-center justify-end gap-4">
        {!isFinalStep && (
          <span className="hidden text-[11px] text-charcoal/50 sm:inline">
            Press Enter ↵
          </span>
        )}

        {isFinalStep ? (
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-sage w-full justify-center px-8 py-4 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Submitting Application...</span>
              </>
            ) : (
              <span>SUBMIT MY APPLICATION</span>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="btn-sage group w-full justify-center px-8 sm:w-auto"
          >
            <span>Continue</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        )}
      </div>
    </div>
  );
};
