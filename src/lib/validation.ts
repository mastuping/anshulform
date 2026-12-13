import { z } from 'zod';
import type { ApplicationFormValues } from '@/types/application';

export const AGE_GROUP_OPTIONS = [
  'Under 18',
  '18–24',
  '25–34',
  '35–44',
  '45–54',
  '55+',
] as const;

export const YOGA_EXPERIENCE_OPTIONS = [
  'Complete beginner',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Experienced practitioner',
] as const;

export const PRACTISED_BEFORE_OPTIONS = [
  'Yes, regularly',
  'Occasionally',
  'I am just starting',
] as const;

export const EXERCISE_FREQUENCY_OPTIONS = [
  'Rarely',
  '1–2 times per week',
  '3–4 times per week',
  'Almost every day',
] as const;

export const TRAINING_GOAL_OPTIONS = [
  'Improve flexibility',
  'Build strength',
  'Learn handstands',
  'Master advanced yoga poses',
  'Fat loss and fitness transformation',
  'Improve balance and mobility',
  'Improve overall fitness',
  'Build a consistent yoga routine',
  'Other',
] as const;

export const MAIN_PRIORITY_OPTIONS = [
  'Handstand mastery',
  'Fat loss',
  'Advanced yoga',
  'Flexibility',
  'Strength',
  'General fitness',
] as const;

export const PROGRAMME_OPTIONS = [
  'Private 1-to-1 online coaching',
  'Advanced yoga training',
  'Handstand training',
  'Fat loss transformation',
  'Online group sessions',
  'Not sure, I need guidance',
] as const;

export const HEALTH_CONDITION_OPTIONS = [
  'No',
  'Yes',
  'Prefer to discuss privately',
] as const;

export const WEEKLY_DAYS_OPTIONS = [
  '2 days',
  '3 days',
  '4 days',
  '5 days',
  '6+ days',
] as const;

export const PREFERRED_TIME_OPTIONS = [
  'Early morning',
  'Morning',
  'Afternoon',
  'Evening',
  'Flexible',
] as const;

export const START_TIMELINE_OPTIONS = [
  'Immediately',
  'Within one week',
  'Within two weeks',
  'Later',
] as const;

export const DISCOVERY_SOURCE_OPTIONS = [
  'Instagram',
  'Friend recommendation',
  'YouTube',
  'Google',
  'Other',
] as const;

export const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'US / Canada (+1)' },
  { code: '+44', label: 'United Kingdom (+44)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+61', label: 'Australia (+61)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+49', label: 'Germany (+49)' },
  { code: '+33', label: 'France (+33)' },
  { code: '+81', label: 'Japan (+81)' },
  { code: '+64', label: 'New Zealand (+64)' },
] as const;

export const applicationSchema = z
  .object({
    // Step 1
    fullName: z
      .string()
      .trim()
      .min(2, 'Please enter your full name.')
      .max(120, 'Name must be under 120 characters.'),
    ageGroup: z
      .string()
      .min(1, 'Please select your age range.'),
    countryCode: z
      .string()
      .trim()
      .regex(/^\+\d{1,4}$/, 'Select a valid country code.'),
    whatsappLocalNumber: z
      .string()
      .trim()
      .refine(
        (val) => {
          const digits = val.replace(/\D/g, '');
          return digits.length >= 6 && digits.length <= 15;
        },
        { message: 'Please enter a valid WhatsApp phone number (6–15 digits).' }
      ),
    email: z
      .string()
      .trim()
      .email('Please enter a valid email address.')
      .max(180, 'Email address is too long.'),
    location: z
      .string()
      .trim()
      .min(2, 'Please enter your city and country.')
      .max(120, 'Location must be under 120 characters.'),

    // Step 2
    yogaExperience: z
      .string()
      .min(1, 'Please select your current yoga experience.'),
    practisedBefore: z
      .string()
      .min(1, 'Please tell me if you have practised yoga before.'),
    exerciseFrequency: z
      .string()
      .min(1, 'Please select how often you currently exercise.'),

    // Step 3
    trainingGoals: z
      .array(z.string())
      .min(1, 'Please select at least one training goal.'),
    trainingGoalsOther: z.string().trim().max(240).default(''),
    mainPriority: z
      .string()
      .min(1, 'Please select your main priority right now.'),

    // Step 4
    selectedProgramme: z
      .string()
      .min(1, 'Please select a training programme.'),
    privateCoachingStyle: z.string().trim().default(''),
    handstandHoldStatus: z.string().trim().default(''),
    fatLossGoal: z.string().trim().default(''),
    advancedPracticeLevel: z.string().trim().default(''),

    // Step 5
    hasHealthCondition: z
      .string()
      .min(1, 'Please select an option regarding health or injuries.'),
    healthConditionDetails: z.string().trim().max(600).default(''),
    weeklyDays: z
      .string()
      .min(1, 'Please select how many days per week you can dedicate.'),
    preferredTime: z
      .string()
      .min(1, 'Please select your preferred training time.'),
    startDate: z
      .string()
      .min(1, 'Please select when you would like to begin.'),

    // Step 6
    discoverySource: z
      .string()
      .min(1, 'Please let me know how you discovered me.'),
    discoveryOther: z.string().trim().max(180).default(''),
    additionalMessage: z.string().trim().max(1500).default(''),
    instagramUsername: z.string().trim().max(100).default(''),
    privacyConsent: z.boolean().refine((val) => val === true, {
      message: 'Please tick the consent box to submit your application.',
    }),
  })
  .superRefine((data, ctx) => {
    if (
      data.trainingGoals.includes('Other') &&
      data.trainingGoalsOther.trim().length < 2
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['trainingGoalsOther'],
        message: 'Please specify your other training goal.',
      });
    }

    if (
      data.selectedProgramme === 'Private 1-to-1 online coaching' &&
      !data.privateCoachingStyle
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['privateCoachingStyle'],
        message: 'Please select your preferred coaching style.',
      });
    }

    if (
      data.selectedProgramme === 'Handstand training' &&
      !data.handstandHoldStatus
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['handstandHoldStatus'],
        message: 'Please let me know your current handstand status.',
      });
    }

    if (
      data.selectedProgramme === 'Fat loss transformation' &&
      !data.fatLossGoal
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fatLossGoal'],
        message: 'Please select your main goal for this programme.',
      });
    }

    if (
      data.selectedProgramme === 'Advanced yoga training' &&
      !data.advancedPracticeLevel
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['advancedPracticeLevel'],
        message: 'Please select your current advanced yoga practice level.',
      });
    }
  });

export const STEP_FIELDS: Record<number, (keyof ApplicationFormValues)[]> = {
  1: [
    'fullName',
    'ageGroup',
    'countryCode',
    'whatsappLocalNumber',
    'email',
    'location',
  ],
  2: ['yogaExperience', 'practisedBefore', 'exerciseFrequency'],
  3: ['trainingGoals', 'trainingGoalsOther', 'mainPriority'],
  4: [
    'selectedProgramme',
    'privateCoachingStyle',
    'handstandHoldStatus',
    'fatLossGoal',
    'advancedPracticeLevel',
  ],
  5: [
    'hasHealthCondition',
    'healthConditionDetails',
    'weeklyDays',
    'preferredTime',
    'startDate',
  ],
  6: [
    'discoverySource',
    'discoveryOther',
    'additionalMessage',
    'instagramUsername',
    'privacyConsent',
  ],
};
