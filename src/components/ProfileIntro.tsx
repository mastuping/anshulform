import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HERO_IMAGE_CANDIDATES = [
  'https://res.cloudinary.com/dtbbz0pzh/image/upload/f_auto,q_auto/IMG_1308',
  'https://res-console.cloudinary.com/dtbbz0pzh/thumbnails/transform/v1/image/upload/Y19maWxsLGhfMjAwLHdfMjAw/v1/SU1HXzEzMDg=/template_primary',
  '/images/anshul-yoga.jpg',
];

export const ProfileIntro: React.FC = () => {
  const [imageIndex, setImageIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const currentSrc = HERO_IMAGE_CANDIDATES[imageIndex];

  return (
    <motion.section
      aria-label="Introduction"
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
      className="pt-10 pb-14 sm:pt-16 sm:pb-20"
    >
      {/* Hero Photograph */}
      <div className="overflow-hidden border border-bordergrey bg-cream">
        {currentSrc ? (
          <img
            src={currentSrc}
            alt="Anshul Kharola practicing yoga"
            loading="eager"
            decoding="async"
            onError={() => setImageIndex((prev) => prev + 1)}
            className="aspect-[4/3] w-full object-cover object-center sm:aspect-[16/10]"
          />
        ) : (
          <div
            role="img"
            aria-label="Placeholder for Anshul Kharola's photograph"
            className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-cream px-6 text-center sm:aspect-[16/10]"
          >
            <div className="mb-4 h-px w-12 bg-sage" />
            <p className="font-serif text-xl text-charcoal sm:text-2xl">
              Anshul Kharola — Yoga Photograph
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-charcoal/65">
              Upload your photograph to{' '}
              <code className="bg-ivory px-1.5 py-0.5 text-[11px]">
                /public/images/anshul-yoga.jpg
              </code>{' '}
              to display it here.
            </p>
          </div>
        )}
      </div>

      {/* Identity & Editorial Headline */}
      <div className="mt-10 sm:mt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-charcoal">
          ANSHUL KHAROLA
        </p>
        <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-sage-dark">
          YOGA TEACHER | ADVANCED YOGA | HANDSTAND SPECIALIST
        </p>

        <h1 className="mt-6 font-serif text-4xl font-normal leading-[1.12] tracking-[-0.01em] text-charcoal sm:text-5xl">
          Build Strength. Master Movement. Transform Yourself.
        </h1>

        <div className="mt-7 space-y-4 text-base leading-[1.75] text-charcoal/85 sm:text-[17px]">
          <p>
            I&apos;m Anshul Kharola, a yoga teacher with 6 years of experience helping
            people improve their strength, flexibility, mobility and overall fitness.
          </p>
          <p>
            Through personalized online coaching, I help students develop their yoga
            practice, master advanced movements and work towards their fitness goals.
          </p>
          <p>
            Whether you&apos;re beginning your journey, working towards your first
            handstand, exploring advanced yoga or looking for a complete fitness
            transformation, I&apos;m here to guide you.
          </p>
        </div>

        {/* Experience Indicator */}
        <div className="mt-10 grid gap-3 border-y border-bordergrey py-5 text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal/80 sm:grid-cols-3 sm:gap-4 sm:text-center">
          <div>6 YEARS OF TEACHING EXPERIENCE</div>
          <div className="sm:border-x sm:border-bordergrey sm:px-3">
            HUNDREDS OF STUDENTS TAUGHT
          </div>
          <div>ONLINE PERSONALIZED COACHING</div>
        </div>
      </div>
    </motion.section>
  );
};
