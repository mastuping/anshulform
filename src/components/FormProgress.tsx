import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface FormProgressProps {
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
}

export const FormProgress: React.FC<FormProgressProps> = ({
  currentStep,
  totalSteps,
  stepTitle,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const percent = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="mb-8">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="font-medium uppercase tracking-[0.16em] text-sage-dark">
          Step {currentStep} of {totalSteps}
        </span>
        <span className="text-charcoal/65">{stepTitle}</span>
      </div>

      {/* Thin progress bar */}
      <div
        role="progressbar"
        aria-valuenow={currentStep}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-label={`Application progress: Step ${currentStep} of ${totalSteps}`}
        className="h-1 w-full overflow-hidden bg-bordergrey"
      >
        <motion.div
          className="h-full bg-sage"
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
          }
        />
      </div>
    </div>
  );
};
