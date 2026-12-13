import React from 'react';
import { AlertTriangle, Check, MessageCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

interface SuccessScreenProps {
  applicantName?: string;
  submissionId?: string;
  emailWarning?: string;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({
  applicantName,
  submissionId,
  emailWarning,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.section
      aria-label="Application Confirmation"
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="border border-bordergrey bg-white px-6 py-12 text-center sm:px-12 sm:py-16"
    >
      <motion.div
        initial={shouldReduceMotion ? undefined : { scale: 0.75, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-sage bg-sage-soft text-sage-dark"
      >
        <Check className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
      </motion.div>

      <h2 className="mt-7 font-serif text-3xl font-normal tracking-wide text-charcoal sm:text-4xl">
        YOUR APPLICATION HAS BEEN RECEIVED.
      </h2>

      <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-charcoal/80">
        {applicantName ? `Thank you, ${applicantName}, for ` : 'Thank you for '}
        sharing your goals with me. I&apos;ll personally review your application and get in
        touch with you on WhatsApp or email to discuss the next steps.
      </p>

      {submissionId && (
        <p className="mt-5 text-xs tracking-wider text-charcoal/55">
          Reference: {submissionId.slice(0, 8).toUpperCase()}
        </p>
      )}

      {emailWarning && (
        <div
          role="status"
          className="mx-auto mt-6 flex max-w-md items-start gap-2.5 border border-amber-300 bg-amber-50 px-4 py-3 text-left text-xs text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>{emailWarning}</span>
        </div>
      )}

      <div className="mt-9 flex flex-col items-center justify-center gap-3 border-t border-bordergrey pt-8">
        <a
          href="https://wa.me/919027089571"
          target="_blank"
          rel="noreferrer"
          className="btn-sage"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Message Anshul on WhatsApp</span>
        </a>
        <span className="text-xs text-charcoal/60">+91 90270 89571</span>
      </div>
    </motion.section>
  );
};
