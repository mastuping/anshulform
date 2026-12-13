import React from 'react';
import { ArrowDown } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

interface Programme {
  number: string;
  title: string;
  description: string;
}

const PROGRAMMES: Programme[] = [
  {
    number: '01',
    title: 'PRIVATE 1-TO-1 YOGA',
    description:
      'Personalized online yoga coaching designed around individual fitness levels and goals.',
  },
  {
    number: '02',
    title: 'ADVANCED YOGA',
    description:
      'Structured training for students looking to improve their strength, flexibility, control and advanced yoga practice.',
  },
  {
    number: '03',
    title: 'HANDSTAND TRAINING',
    description:
      'Specialized guidance to develop balance, strength, coordination and handstand skills progressively.',
  },
  {
    number: '04',
    title: 'FAT LOSS TRANSFORMATION',
    description:
      'Personalized movement and yoga-based fitness training to support healthier lifestyle and body composition goals.',
  },
  {
    number: '05',
    title: 'GROUP YOGA SESSIONS',
    description:
      'Online group training with structured sessions and guided practice.',
  },
];

interface ProgrammeListProps {
  onStartApplication: () => void;
}

export const ProgrammeList: React.FC<ProgrammeListProps> = ({ onStartApplication }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <>
      {/* Section B: My Training Programmes */}
      <motion.section
        aria-label="Training Programmes"
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-sage-dark">
          Online Training Programmes
        </p>
        <h2 className="mt-3 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
          How We Can Work Together
        </h2>

        <div className="mt-8 divide-y divide-bordergrey border-y border-bordergrey">
          {PROGRAMMES.map((programme) => (
            <div
              key={programme.number}
              className="grid gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:py-7"
            >
              <div className="flex items-baseline gap-3 sm:col-span-5">
                <span className="text-xs font-medium text-sage-dark">
                  {programme.number}
                </span>
                <h3 className="font-serif text-xl font-medium tracking-wide text-charcoal">
                  {programme.title}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-charcoal/80 sm:col-span-7 sm:text-[15px]">
                {programme.description}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Section C: Application Introduction */}
      <motion.section
        aria-label="Application Introduction"
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14"
      >
        <div className="bg-cream px-6 py-10 sm:px-10 sm:py-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-sage-dark">
            Coaching Application
          </p>
          <h2 className="mt-3 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
            Let&apos;s Start Your Yoga Journey
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal/85">
            Every student has different goals, experience and physical abilities. Fill out
            this short application so I can understand your requirements and guide you
            towards the right training programme.
          </p>

          <div className="mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onStartApplication}
              className="btn-sage group"
            >
              <span>START YOUR APPLICATION</span>
              <ArrowDown
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>

            <span className="text-xs tracking-wide text-charcoal/65">
              Approximately 2–3 minutes
            </span>
          </div>
        </div>
      </motion.section>
    </>
  );
};
