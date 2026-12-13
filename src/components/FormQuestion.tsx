import React from 'react';
import { Check } from 'lucide-react';

interface QuestionBlockProps {
  id?: string;
  question: string;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}

export const QuestionBlock: React.FC<QuestionBlockProps> = ({
  id,
  question,
  hint,
  required = false,
  optional = false,
  error,
  children,
}) => (
  <div className="space-y-3">
    <label htmlFor={id} className="block">
      <span className="font-serif text-xl font-normal leading-snug text-charcoal sm:text-2xl">
        {question}
        {required && (
          <span className="ml-1 font-sans text-sm text-sage-dark" aria-hidden="true">
            *
          </span>
        )}
      </span>
      {optional && !required && (
        <span className="ml-2 inline-block text-xs font-normal text-charcoal/55">
          (Optional)
        </span>
      )}
      {hint && <span className="mt-1 block text-xs text-charcoal/65">{hint}</span>}
    </label>

    {children}

    {error && (
      <p role="alert" className="text-xs font-medium text-red-700">
        {error}
      </p>
    )}
  </div>
);

export const textInputClass =
  'w-full border border-bordergrey bg-white px-4 py-3.5 text-sm text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-sage focus:outline-none focus:ring-1 focus:ring-sage sm:text-base';

interface SelectionCardProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  type?: 'radio' | 'checkbox';
}

export const SelectionCard: React.FC<SelectionCardProps> = ({
  label,
  selected,
  onClick,
  type = 'radio',
}) => (
  <button
    type="button"
    role={type}
    aria-checked={selected}
    onClick={onClick}
    className={`flex min-h-[50px] w-full items-center gap-3.5 border px-4 py-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage ${
      selected
        ? 'border-sage bg-sage-soft/75 text-charcoal'
        : 'border-bordergrey bg-white text-charcoal/90 hover:border-charcoal/40'
    }`}
  >
    <span
      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center border transition-colors ${
        type === 'radio' ? 'rounded-full' : 'rounded-[2px]'
      } ${
        selected
          ? 'border-sage-dark bg-sage text-white'
          : 'border-charcoal/30 bg-white'
      }`}
    >
      {selected && <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />}
    </span>
    <span className="text-sm font-medium sm:text-[15px]">{label}</span>
  </button>
);
